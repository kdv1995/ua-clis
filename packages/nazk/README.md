# ua-nazk

CLI for the **NAZK** Unified State Register of Asset Declarations — the open API
publishing Ukrainian officials' asset declarations. Read-only, no auth. Output
is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

Useful for **KYC / due-diligence**: looking up the declared assets, income, and
interests of public officials and candidates.

## Auth

None. This is a public open API.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `NAZK_BASE_URL` | no | `https://public-api.nazk.gov.ua` | Override the API root (e.g. for staging) |

## Commands

| Command | Description |
|---|---|
| `search [--query <q>] [--year <y>] [--page <n>] [--props '<json>']` | Search declarations (flags merge over `--props`) |
| `declaration <id>` | Fetch a single declaration by id |
| `countries` | List the country reference used across declarations |
| `call <path> [--props '<json>']` | GET any open endpoint directly, props forwarded as query |

Add `--raw` to any command for compact single-line JSON.

### Search parameters

The `search` command merges explicit flags on top of `--props`, then forwards
them as query parameters to `/v2/documents/list`:

| Parameter | Flag | Notes |
|---|---|---|
| `query` | `--query` | Full-text query, 3-255 chars |
| `declaration_year` | `--year` | `>= 2015` |
| `page` | `--page` | `1-100` |
| `user_declarant_id` | `--props` | Declarant id |
| `document_type` | `--props` | Document type |
| `declaration_type` | `--props` | Declaration type |

## Examples

```bash
# Search by name and year
ua-nazk search --query "Іванов Іван" --year 2023

# Page through results, plus extra filters via --props
ua-nazk search --query "Петренко" --page 2 --props '{"declaration_type":1}'

# Fetch one declaration document
ua-nazk declaration 0a1b2c3d-...

# Country reference
ua-nazk countries

# Escape hatch: any open endpoint, props forwarded as query params
ua-nazk call /v2/documents/list --props '{"query":"Коваль","declaration_year":2022}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props` JSON)

> This is a **read-only open API** of public asset declarations. There are no
> write operations and no authentication.
