# ua-unitalk

CLI for the **UniTalk IP-telephony API** — outbound calls, text-to-speech, call
analytics and call history. Output is JSON on stdout; errors are JSON on stderr
with non-zero exit codes, so it composes cleanly in agent pipelines.

> `call-direct` initiates a **real, billable outbound phone call** — it is gated
> behind `--confirm`.

## Auth

Generate an API key in your UniTalk personal account (особистий кабінет →
Інтеграції / API) and export it. It is sent as the `Authorization: Bearer <key>`
header on every request:

```bash
export UNITALK_API_KEY=your-key-here
```

The base URL defaults to `https://api.unitalk.cloud/api`; override it with
`UNITALK_BASE_URL` if needed.

## Commands

| Command | Description |
|---|---|
| `call-direct --props '<json>' --confirm` | Place a real outbound call (`POST /phones/directCall`; billable, needs `--confirm`) |
| `tts --props '<json>'` | Synthesize speech from text (`POST /audio/tts`) |
| `analytics --props '<json>'` | Create a call-analytics report (`POST /calls/analytics/create`) |
| `call <METHOD> <path> [--props '<json>']` | Call any UniTalk endpoint directly (e.g. call history) |

Add `--raw` to any command for compact single-line JSON.

For `call`, `--props` becomes the query string for `GET`/`DELETE` and the JSON
body for other methods.

## Examples

```bash
# Place a real outbound call (guarded)
ua-unitalk call-direct --props '{"from":"0445000000","to":"0671234567"}' --confirm

# Synthesize speech from text
ua-unitalk tts --props '{"text":"Вітаємо у UniTalk","ssml":false}'

# Build a call-analytics report for a date range
ua-unitalk analytics --props '{"dateFrom":"2026-01-01","dateTo":"2026-01-31"}'

# Escape hatch: any endpoint not exposed as a typed command (e.g. call history)
ua-unitalk call POST /calls/history --props '{"dateFrom":"2026-01-01","limit":50}'
```

## Rate limits

UniTalk applies a per-key rate limit (roughly **30 requests / 10 seconds**).
The shared HttpClient retries transient `429`/`5xx` responses with exponential
backoff; for bulk work, pace your calls to stay under the limit.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `UNITALK_API_KEY` or a required arg)
- `3` confirmation required (`call-direct` run without `--confirm`)

> Endpoint paths follow the public UniTalk API
> (`https://api.unitalk.cloud/api/*`). Verify exact request/response field names
> and paths against the current UniTalk API references
> (https://unitalk.cloud/api-references/) before production use — the generic
> `call` command covers any method or path not exposed as a typed command.
