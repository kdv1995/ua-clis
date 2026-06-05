# ua-layboard

Read-only CLI for **Layboard** jobs-abroad listings via the public **RSS feed**.
No authentication required. Output is JSON on stdout.

> Layboard exposes no official write API or feed. This CLI consumes the public
> RSS feed, which is a small **latest-items window** mixing both **vacancies and
> resumes**. There is no pagination or historical archive — only the most recent
> entries are available.

## Commands

| Command | Description |
|---|---|
| `vacancies [--locale ua] [--type <t>] [--limit <n>]` | Latest listings (vacancies + resumes) |
| `feed <path> [--limit <n>]` | Fetch & parse any Layboard feed path |

Add `--raw` for compact JSON.

## Examples

```bash
ua-layboard vacancies --limit 5
ua-layboard vacancies --locale ua --limit 5
ua-layboard vacancies --type vacancy --limit 5
ua-layboard feed '/rss?type=vacancy' --limit 5
```

## Configuration

`LAYBOARD_BASE_URL` (optional) overrides the base URL. Default: `https://layboard.com`.

## Exit codes
`0` ok · `1` feed/network error · `2` config error
