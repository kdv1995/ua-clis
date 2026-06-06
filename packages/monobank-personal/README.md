# ua-mono-personal

CLI for the **monobank Personal API** (distinct from the acquiring / Merchant
API) — your own client info, account statements, public currency rates, and
statement webhooks. Output is JSON on stdout; errors are JSON on stderr with
non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Get a **personal token for free** at <https://api.monobank.ua/> — open the page
on your phone, scan the QR code with the monobank app, and copy the issued
token. It is sent as the `X-Token` header on authenticated requests:

```bash
export MONOBANK_PERSONAL_TOKEN=your-token-here
```

The base URL defaults to `https://api.monobank.ua` and can be overridden with
`MONOBANK_PERSONAL_BASE_URL`.

> The `currency` command hits a **public** endpoint and works without a token.

## Commands

| Command | Description |
|---|---|
| `client-info` | Accounts and jars for the token owner |
| `statement <account> <from> <to>` | Account statement for a window (`account` `0` = default; `from`/`to` are UTC Unix seconds) |
| `currency` | Public currency rates (no token required) |
| `set-webhook --url <url> --confirm` | Register a statement webhook (write; needs `--confirm`) |
| `call <METHOD> <path> [--props '<json>']` | Call any personal endpoint directly |

Add `--raw` to any command for compact single-line JSON.

For `call`, `--props` becomes the query string for `GET`/`DELETE` and the JSON
body for other methods (`POST`/`PUT`).

## Examples

```bash
# Accounts and jars
ua-mono-personal client-info

# Statement for the default account over a UTC Unix-seconds window
ua-mono-personal statement 0 1700000000 1700100000

# Public exchange rates (no token needed)
ua-mono-personal currency

# Register a statement webhook (guarded)
ua-mono-personal set-webhook --url https://shop/hook --confirm

# Escape hatch: any documented endpoint
ua-mono-personal call GET /personal/client-info
```

## Notes

- The statement window must be **<= 31 days + 1 hour**.
- The Personal API is **rate-limited to roughly one request per 60 seconds**.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `MONOBANK_PERSONAL_TOKEN` or a required arg)
- `3` confirmation required (a write command, e.g. `set-webhook`, run without `--confirm`)

> Base URL and endpoint paths follow the public monobank Personal API
> (`https://api.monobank.ua`). See the official docs at
> <https://api.monobank.ua/docs/> before production use.
