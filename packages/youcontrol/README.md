# ua-youcontrol

CLI for the **YouControl / YouScore** counterparty intelligence & compliance
API — look up a company by EDRPOU/code, search counterparties, and call any
documented endpoint directly. Output is JSON on stdout; errors are JSON on
stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

This CLI is **read-only**: no command moves money or mutates records, so there
are no `--confirm` guards.

## Auth

Set the API key issued for your account. It is sent as the `Authorization`
request header (preferred) and is also accepted by the API as an `apiKey` query
parameter — both are applied automatically.

```bash
export YOUCONTROL_API_KEY=your-key-here
# Optional: override the API host (see caveat below)
export YOUCONTROL_BASE_URL=https://api.youscore.com.ua
```

## Commands

| Command | Description |
|---|---|
| `company <code>` | Look up a company by EDRPOU / registration code (`GET /company/{code}`) |
| `search --query <q>` | Free-text counterparty search (`GET /search?query=...`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly (generic escape hatch) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Look up a company by EDRPOU
ua-youcontrol company 12345678

# Search counterparties by name
ua-youcontrol search --query "rozetka"

# Escape hatch: any documented endpoint, GET with query params
ua-youcontrol call GET company/12345678/finance --props '{"year":2024}'

# Escape hatch: a POST endpoint (params become the JSON body)
ua-youcontrol call POST export --props '{"code":"12345678","format":"pdf"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `YOUCONTROL_API_KEY` or a required argument)
- `3` confirmation required — not used by this read-only CLI

## Caveat — verify endpoints before production

The YouControl / YouScore API host, exact endpoint paths, and auth header name
are gated behind a **commercial contract and per-account Swagger**. The defaults
here (`https://api.youscore.com.ua`, `Authorization` header, `/company/{code}`,
`/search?query=...`) are best-effort placeholders. **Set `YOUCONTROL_BASE_URL`
and verify every path/parameter against your account's Swagger before
production use.** The generic `call` command exists precisely so you can reach
the real, documented endpoints without waiting on a typed wrapper.
