# ua-dou

Read-only CLI for **DOU.ua** job vacancies via the official public **RSS feeds**.
No authentication required. Output is JSON on stdout.

> DOU has no write/JSON API — staff officially recommend the RSS feeds. This CLI
> consumes those feeds (general, filtered, or per-company).

## Commands

| Command | Description |
|---|---|
| `vacancies [--category <c>] [--city <c>] [--search <q>] [--limit <n>]` | List vacancies |
| `company <slug> [--limit <n>]` | A company’s vacancies (e.g. `ukrsibbank`) |
| `feed <path> [--limit <n>]` | Fetch & parse any DOU feed path |

Add `--raw` for compact JSON.

## Examples

```bash
ua-dou vacancies --category Python --city Kyiv --limit 5
ua-dou company ukrsibbank --limit 10
ua-dou feed '/vacancies/feeds/?search=golang' --limit 5
```

## Exit codes
`0` ok · `1` feed/network error · `2` config error
