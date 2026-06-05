# ua-lobbyx

CLI for **Lobby X** open partner vacancy feeds — read-only JSON, no auth. Output
is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

## Auth

None. These are public partner vacancy feeds served under `/wp-json/`.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `LOBBYX_BASE_URL` | no | `https://thelobbyx.com` | Override the site root (e.g. for staging) |

## Commands

| Command | Description |
|---|---|
| `vacancies [--source arsenal\|rezerv\|diia]` | List open partner vacancies (default `arsenal`) |
| `call <path> [--props '<json>']` | GET any open feed under `/wp-json/` directly |

Add `--raw` to any command for compact single-line JSON.

### Sources

| Source | Feed path |
|---|---|
| `arsenal` | `/wp-json/arsenal.talantiv.in.ua/get-vacancies` |
| `rezerv` | `/wp-json/rezerv-plus-miltech/get-vacancies` |
| `diia` | `/wp-json/diia.gov.ua/education/get-new-vacancies` |

## Examples

```bash
# Default source (arsenal)
ua-lobbyx vacancies

# A specific partner feed
ua-lobbyx vacancies --source diia

# Escape hatch: any open feed under /wp-json/, props forwarded as query params
ua-lobbyx call arsenal.talantiv.in.ua/get-vacancies --props '{"page":2}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. unknown `--source`)

> These are **read-only open partner JSON feeds**. The inbound `hirefire/*` write
> API is key-gated and out of scope for this CLI.
