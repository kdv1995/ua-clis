# ua-privat

CLI for **PrivatBank** public exchange rates — read-only JSON, no auth. Output
is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

PrivatBank's API was the world's first public bank API. This CLI exposes the
**exchange-rate** endpoints only.

## Auth

None. The exchange-rate endpoints are public and require no authentication.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `PRIVATBANK_BASE_URL` | no | `https://api.privatbank.ua` | Override the API root (e.g. for a proxy/mirror) |

## Commands

| Command | Description |
|---|---|
| `rates [--coursid <n>]` | Current rates (`5` = cash [default], `11` = cashless) |
| `history --date <DD.MM.YYYY>` | Archive rates for a day (~4 years back) |
| `call <path> [--props '<json>']` | GET any PrivatBank path directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Current cash rates (coursid 5)
ua-privat rates

# Current cashless rates
ua-privat rates --coursid 11

# Archive rates for a specific day
ua-privat history --date 01.12.2024

# Escape hatch: any path, props forwarded as query params
ua-privat call '/p24api/pubinfo?json&exchange' --props '{"coursid":11}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `--date`, malformed `--props`)

> This CLI covers **public exchange rates only**. PrivatBank's merchant and
> autoclient APIs are separate, key-gated, and out of scope here.
