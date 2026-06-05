# ua-clarity

CLI for the **Clarity Project API** — Prozorro/EDR company and tender analytics.
**Read-only.** Output is JSON on stdout; errors are JSON on stderr with non-zero
exit codes, so it composes cleanly in agent pipelines.

## Auth

Clarity uses an API key. Request access via Clarity Project's developer/API
section, then export it:

```bash
export CLARITY_API_KEY=your-key-here
# Optional base URL override (default: https://clarity-project.info/api)
export CLARITY_BASE_URL=https://clarity-project.info/api
```

The key is sent both as the `Api-Key` request header and as a `key` query
parameter for compatibility.

## Commands

| Command | Description |
|---|---|
| `company <code>` | Look up a company / legal entity by EDR code (ЄДРПОУ) |
| `method <name> [--props '<json>']` | Call any query method (e.g. `tender.ids`, `edr.info`) |
| `call <METHOD> <path> [--props '<json>']` | Raw read-only GET against any path |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Look up a company by its EDR code
ua-clarity company 12345678

# Generic query method with parameters
ua-clarity method tender.ids --props '{"region":"Kyiv","limit":10}'

# Escape hatch: a raw GET against any path
ua-clarity call edr.info edr/12345678 --props '{"format":"json"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `CLARITY_API_KEY`)
- `3` confirmation required (not used: this CLI is read-only)

> **Verify before production use.** Clarity Project's base URL, auth header
> (`Api-Key` vs `key` query param), and method/endpoint names (e.g. `/edr/{code}`,
> `tender.ids`, `edr.info`) are best-effort here and should be confirmed against
> Clarity's official API docs / GitHub. Set `CLARITY_BASE_URL` / `CLARITY_API_KEY`
> accordingly.
