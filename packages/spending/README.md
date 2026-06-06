# ua-spending

CLI for **Є-data** (`spending.gov.ua`) — Ukraine's public-funds portal run by the
Ministry of Finance. Exposes government **transactions** (treasury payments) and
**contracts** (disposer procurement). Read-only, no auth. Output is JSON on
stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

Useful for **vendor due-diligence by EDRPOU**: pass a counterparty's EDRPOU code
to see what public money has flowed to (or through) it — which budget bodies
contracted with it and what treasury payments it received.

## Auth

None. This is a public, read-only government API.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `SPENDING_BASE_URL` | no | `https://api.spending.gov.ua` | Override the API root (e.g. for staging) |

## Commands

| Command | Description |
|---|---|
| `contracts [--props '<json>']` | Government procurement contracts of budget disposers |
| `transactions [--props '<json>']` | Treasury budget transactions (payments) |
| `call <path> [--props '<json>']` | GET any Є-data endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`--props` is a JSON object forwarded verbatim as query parameters. Common
filters: `edrpou`, `amountFrom`, `amountTo`, `cpv`, `dateFrom`, `dateTo`,
`page`. All responses are shaped `{ "documents": [ ... ] }`.

## Examples

```bash
# Contracts where a vendor (by EDRPOU) is a party
ua-spending contracts --props '{"edrpou":"12345678"}'

# Large contracts in a date window
ua-spending contracts --props '{"amountFrom":1000000,"dateFrom":"2024-01-01","dateTo":"2024-12-31"}'

# Treasury payments touching an EDRPOU
ua-spending transactions --props '{"edrpou":"12345678"}'

# Escape hatch: any endpoint, props forwarded as query params
ua-spending call /api/v2/transactions --props '{"page":2}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props` JSON)

> This is a **read-only** public-funds API. There are no write operations and no
> `--confirm` flag.
