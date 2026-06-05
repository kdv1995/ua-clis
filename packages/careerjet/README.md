# ua-careerjet

CLI for the **Careerjet Publisher/Affiliate API** — job search across the
Careerjet aggregator. Output is JSON on stdout; errors are JSON on stderr with
non-zero exit codes, so it composes cleanly in agent pipelines.

> Careerjet is a global job-search aggregator with a Ukrainian localization
> (careerjet.com.ua). Results are localized via `locale_code`, which defaults to
> `uk_UA` (Ukraine) in this CLI.

## Auth

Get a Publisher key at <https://www.careerjet.com/partners/api/> and export it.
The key is sent as HTTP Basic auth (key as username, empty password):

```bash
export CAREERJET_API_KEY=your-key-here
# Optional: override the API base URL
export CAREERJET_BASE_URL=https://search.api.careerjet.net
```

## Commands

| Command | Description |
|---|---|
| `search --keywords <q> [--location <l>] [--page <n>] [--pagesize <n>] [--sort <s>] [--locale <code>]` | Search jobs |
| `call <path> [--props '<json>']` | GET any API path directly with raw query params |

`--sort` accepts `relevance` (default), `date`, or `salary`.
`--locale` sets `locale_code` (default `uk_UA`).

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Search developer jobs in Kyiv (Ukrainian localization by default)
ua-careerjet search --keywords "developer" --location "Kyiv"

# Page 2, 10 per page, newest first
ua-careerjet search --keywords "qa engineer" --page 2 --pagesize 10 --sort date

# A different locale
ua-careerjet search --keywords "developer" --locale en_GB

# Escape hatch: hit the query endpoint directly
ua-careerjet call /v4/query --props '{"keywords":"react","location":"Lviv"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `CAREERJET_API_KEY`)

> Endpoint/parameter names follow the Careerjet Publisher/Affiliate API surface.
> Verify exact query parameters against the current partner documentation before
> production use.
