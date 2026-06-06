# ua-opendata

CLI for **data.gov.ua** — Ukraine's national open-data portal, exposing roughly
**80k datasets** through the standard **CKAN Action API**. Read-only, no auth.
Output is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so
it composes cleanly in agent pipelines.

## Auth

None. The `/api/3/action/*` endpoints are public. (The portal's HTML pages block
obvious bots, so the CLI sends a realistic browser `User-Agent`; the JSON API
responds fine.)

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `OPENDATA_BASE_URL` | no | `https://data.gov.ua` | Override the portal root (e.g. for a mirror) |

## Commands

| Command | Description |
|---|---|
| `packages` | List all dataset names (`package_list`) |
| `package <id>` | Full metadata for one dataset (`package_show`) |
| `resource <id>` | Metadata for one resource/file (`resource_show`) |
| `search --query <q> [--rows <n>]` | Full-text dataset search (`package_search`, default 20 rows) |
| `datastore <resourceId> [--props '<json>']` | Query a datastore resource's rows (`datastore_search`) |
| `call <action> [--props '<json>']` | Call any CKAN action by name; props become query parameters |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# All dataset names on the portal
ua-opendata packages

# One dataset's metadata
ua-opendata package vytraty-derzhavnoho-byudzhetu

# Search datasets
ua-opendata search --query "бюджет" --rows 5

# A resource's metadata, then its tabular rows
ua-opendata resource 7a8b9c0d-1234-5678-9abc-def012345678
ua-opendata datastore 7a8b9c0d-1234-5678-9abc-def012345678 --props '{"limit":5}'

# Escape hatch: any CKAN action, props forwarded as query params
ua-opendata call organization_list --props '{"all_fields":true}'
```

## CKAN endpoints

All commands map onto the CKAN Action API (`GET`, JSON `{success, result}`):

| Endpoint | Mapped command |
|---|---|
| `/api/3/action/package_list` | `packages` |
| `/api/3/action/package_show?id=<id>` | `package <id>` |
| `/api/3/action/resource_show?id=<id>` | `resource <id>` |
| `/api/3/action/package_search?q=<q>&rows=<n>` | `search` |
| `/api/3/action/datastore_search?resource_id=<id>` | `datastore` |

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props` JSON)

> This is a **read-only** client over a public open-data API. There is no write
> path and no `--confirm` flag.
