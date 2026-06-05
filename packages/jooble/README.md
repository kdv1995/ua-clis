# ua-jooble

CLI for the **Jooble** job-search aggregator API — search jobs by keyword and
location. Output is JSON on stdout; errors are JSON on stderr with non-zero exit
codes, so it composes cleanly in agent pipelines. Read-only.

## Auth

Request an API key from the Jooble API dashboard and export it. The key is
embedded into the request path (`POST /api/{JOOBLE_API_KEY}`):

```bash
export JOOBLE_API_KEY=your-key-here
```

## Commands

| Command | Description |
|---|---|
| `search --keywords <q> [--location <l>] [--page <n>]` | Search jobs by keywords |
| `call [--props '<json>']` | POST an arbitrary JSON body to the search endpoint |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Search for developer jobs
ua-jooble search --keywords "developer"

# Filter by location and page through results
ua-jooble search --keywords "qa engineer" --location "Kyiv" --page 2

# Escape hatch: pass extra request fields (radius, salary, ResultOnPage, ...)
ua-jooble call --props '{"keywords":"rust","location":"Lviv","radius":"50","ResultOnPage":20}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `JOOBLE_API_KEY`)
- `3` confirmation required (not used: this CLI is read-only)

> Jooble auth puts the API key in the URL path and the request body fields are
> case-sensitive (e.g. `ResultOnPage`). Verify the exact request schema and any
> additional fields against the current Jooble API docs before production use.
