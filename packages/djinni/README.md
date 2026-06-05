# ua-djinni

Read-only CLI for **Djinni** IT job vacancies via the public **RSS feed**.
No authentication required. Output is JSON on stdout.

> This CLI consumes the public RSS feed at `/jobs/rss/`. Djinni's
> employer/write API is gated (a per-employer API key issued from the Djinni
> profile / `magic@djinni.co`) and is **out of scope** here.

## Commands

| Command | Description |
|---|---|
| `vacancies [--keyword <k>] [--exp-level <e>] [--location <l>] [--salary <s>] [--limit <n>]` | List vacancies |
| `feed <path> [--limit <n>]` | Fetch & parse any Djinni feed path |

Add `--raw` for compact JSON.

## Examples

```bash
ua-djinni vacancies --keyword Python --location kyiv --limit 5
ua-djinni vacancies --exp-level 2y --salary 3000 --limit 10
ua-djinni feed '/jobs/rss/?primary_keyword=golang' --limit 5
```

The `vacancies` filters are passed straight through as RSS query params
(`primary_keyword`, `exp_level`, `location`, `salary`).

## Configuration

| Env var | Default | Description |
|---|---|---|
| `DJINNI_BASE_URL` | `https://djinni.co` | Override the base URL (optional) |

## Exit codes
`0` ok · `1` feed/network error · `2` config error
