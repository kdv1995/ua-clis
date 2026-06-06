# ua-dps

CLI for the **DPS (State Tax Service of Ukraine) Electronic Cabinet** open
registers — VAT payers, non-profit organisations, excise licences, and the
single-tax payers export. Output is JSON on stdout; errors are JSON on stderr
with non-zero exit codes, so it composes cleanly in agent pipelines.

These are **read-only register lookups** — useful for checking a counterparty's
VAT/tax status by EDRPOU/TIN before doing business with them.

## Auth

Generate a token in the DPS Electronic Cabinet open part
("Відкрита частина" → Tokens / "Токени") and export it:

```bash
export DPS_TOKEN=your-token-here
```

The token is injected into the JSON body of register requests. There is a limit
of roughly **1000 requests per day per token**.

To point at a non-default host, set `DPS_BASE_URL` (defaults to
`https://cabinet.tax.gov.ua`).

## Commands

| Command | Description |
|---|---|
| `vat [--props '<json>']` | Query the VAT-payer registry (`pdv_act/list`) |
| `non-profit [--props '<json>']` | Query the non-profit organisations registry |
| `excise [--props '<json>']` | Query the excise-goods licence registry |
| `single-tax [--props '<json>']` | Export the single-tax payers registry (open GET) |
| `call <METHOD> <path> [--props '<json>']` | Call any register endpoint directly |

Add `--raw` to any command for compact single-line JSON.

For `vat`, `non-profit`, and `excise` the `--props` object is merged into the
JSON body alongside the token. For `single-tax` it is sent as the query string.
For `call`, `--props` is the request body (with the token injected) on
`POST`/`PUT`/`PATCH`, or the query string on `GET`/`DELETE`.

## Examples

```bash
# Check whether a counterparty is a registered VAT payer
ua-dps vat --props '{"edrpou":"12345678"}'

# Look up a non-profit organisation
ua-dps non-profit --props '{"edrpou":"00032112"}'

# Export the single-tax payers registry
ua-dps single-tax

# Escape hatch: any documented register endpoint
ua-dps call POST /ws/api/public/registers/ev --props '{"edrpou":"12345678"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `DPS_TOKEN`, malformed `--props`)

> Endpoint and request-body shapes follow the DPS Electronic Cabinet open
> registers API. Verify the exact request bodies against
> <https://cabinet.tax.gov.ua/help/api-registers.html> before production use.
