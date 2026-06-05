# ua-portmone

CLI for the **Portmone** payments gateway — payment status lookups, payment-link
building, and generic gateway requests. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Set your Portmone merchant credentials (issued in the merchant cabinet):

```bash
export PORTMONE_PAYEE_ID=your-payee-id
export PORTMONE_LOGIN=your-login
export PORTMONE_PASSWORD=your-password
# optional: override the gateway base URL
export PORTMONE_BASE_URL=https://www.portmone.com.ua
```

Credentials are read lazily, so `--help` works without them.

## Commands

| Command | Description |
|---|---|
| `status --order <shopOrderNumber>` | Look up payment status (gateway `result` method, read-only) |
| `payment-link --props '<json>'` | Build a payment-link form post from `PAYEE_ID` + fields (no network) |
| `request --props '<json>'` | Generic POST of a raw JSON payload to `/gateway/` |
| `call --props '<json>'` | Alias of `request` (generic POST to `/gateway/`) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Read-only: payment status by shop order number
ua-portmone status --order ORDER-42

# Build a payment link (no network) — emits the form URL + fields to POST
ua-portmone payment-link --props '{"amount":"100.00","description":"Order 42","shop_order_number":"ORDER-42"}'

# Escape hatch: post any gateway payload directly
ua-portmone request --props '{"method":"result","shopOrderNumber":"ORDER-42"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `PORTMONE_PAYEE_ID` / `PORTMONE_LOGIN` / `PORTMONE_PASSWORD`, or malformed `--props` JSON)
- `3` confirmation required (reserved; no destructive command here)

> **Caveat — verify against your merchant docs before production.** Portmone
> exposes several integration modes (Payment Link / Payment Gateway / Host-to-Host)
> with different endpoints, field names, and auth. This CLI assumes a single
> `POST /gateway/` JSON endpoint and a `result` method for status. Confirm the
> exact gateway path, request field names, and auth mode against your Portmone
> merchant documentation before relying on it in production.
>
> `request`/`call` post arbitrary payloads and can trigger **real** payment
> operations depending on the `method` you send — use deliberately.
