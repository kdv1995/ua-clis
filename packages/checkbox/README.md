# ua-checkbox

CLI for the **Checkbox ПРРО** fiscalization API — cashier sign-in, shifts, fiscal
receipts, and reports. Output is JSON on stdout; errors are JSON on stderr with
non-zero exit codes, so it composes cleanly in agent pipelines.

Checkbox is the **best-documented Ukrainian fiscal API** (OpenAPI spec at
<https://api.checkbox.ua/api/docs>) and is **self-serve**, which makes it the
easiest ПРРО to automate against.

## Auth

Every request carries `X-Client-Name` and `X-License-Key`. Set the licence key:

```bash
export CHECKBOX_LICENSE_KEY=your-cash-register-licence-key
```

Then authenticate one of three ways. Either provide a pre-issued Bearer token:

```bash
export CHECKBOX_TOKEN=your-token
```

…or let the CLI sign in for you (the returned `access_token` is cached for the
lifetime of the process):

```bash
# login + password
export CHECKBOX_LOGIN=cashier@example.com
export CHECKBOX_PASSWORD=your-password

# …or a cashier PIN (uses POST /api/v1/cashier/signinPinCode)
export CHECKBOX_PIN=0000
```

When `CHECKBOX_TOKEN` is set it takes precedence over signin. Authenticated calls
send `Authorization: Bearer {token}` in addition to the client/licence headers.
Override the API host with `CHECKBOX_BASE_URL` (default `https://api.checkbox.ua`),
and the client identifier with `CHECKBOX_CLIENT_NAME` (default `ua-cli/0.1`).

## Commands

| Command | Description |
|---|---|
| `signin` | Sign in and print the `access_token` |
| `me` | Fetch the signed-in cashier's profile |
| `shifts [--props '<json>']` | List shifts |
| `shift-open --confirm [--props '<json>']` | Open a fiscal shift (needs `--confirm`) |
| `receipt-sell --props '<json>' --confirm` | Register a fiscal sell receipt (needs `--confirm`) |
| `receipts [--props '<json>']` | List receipts |
| `reports [--props '<json>']` | List/aggregate reports |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly (auto-authenticated) |

Add `--raw` to any command for compact single-line JSON.

> **`shift-open` and `receipt-sell` are real fiscal operations** registered with
> the tax authority (`receipt-sell` also charges the customer). They are gated
> behind `--confirm`; running them without it exits with code `3` and performs no
> request.

## Examples

```bash
# Sign in (uses CHECKBOX_LOGIN / CHECKBOX_PASSWORD, or CHECKBOX_PIN)
ua-checkbox signin

# Who am I?
ua-checkbox me

# List shifts
ua-checkbox shifts --props '{"limit":5}'

# Open a fiscal shift (real operation: requires --confirm)
ua-checkbox shift-open --confirm

# Register a fiscal sell receipt (real charge: requires --confirm)
ua-checkbox receipt-sell --props '{"goods":[{"good":{"code":"1","price":1000},"quantity":1000}],"payments":[{"type":"CASH","value":1000}]}' --confirm

# Reports
ua-checkbox reports --props '{"from_date":"2024-01-01"}'

# Escape hatch: any endpoint, auto-authenticated
ua-checkbox call GET /api/v1/shifts --props '{"limit":1}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing credentials or a required argument)
- `3` confirmation required (a fiscal command run without `--confirm`)

> Base URL (`https://api.checkbox.ua`), the `/api/v1/cashier/signin` flow
> (`access_token` in the response), and the shift/receipt/report endpoint shapes
> follow the documented Checkbox API. Verify exact field names and the
> `receipt-sell` body against the current official OpenAPI spec before
> production use.
