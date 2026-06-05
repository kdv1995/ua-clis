# ua-opendatabot

CLI for the **Opendatabot v3 API** — Ukrainian state registries: companies
(EDRPOU), full-text search, registration changes, court decisions, vehicles,
realty, sanctions, and subscriptions. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Get an API key from your Opendatabot developer cabinet and export it. It is sent
as the `apiKey` query parameter on every request automatically.

```bash
export OPENDATABOT_API_KEY=your-key-here
# Optional base-URL override (defaults to https://opendatabot.com/api/v3)
# export OPENDATABOT_BASE_URL=https://opendatabot.com/api/v3
```

## Commands

| Command | Description |
|---|---|
| `company <code>` | Company by EDRPOU code (`GET /company/{code}`) |
| `search --query <q>` | Full-text registry search (`GET /search`) |
| `registration-actions [--props <json>]` | Registration changes (`GET /registration-actions`) |
| `court [--props <json>]` | Court decisions (`GET /court-decisions`) |
| `vehicle [--props <json>]` | Vehicle lookup (`GET /vehicle`) |
| `realty [--props <json>]` | Realty lookup (`GET /realty`) |
| `sanctions [--props <json>]` | Sanctions lookup (`GET /sanctions`) |
| `subscribe --props <json> --confirm` | Create a subscription (`POST /subscriptions`; needs `--confirm`) |
| `unsubscribe <id> --confirm` | Delete a subscription (`DELETE /subscriptions/{id}`; needs `--confirm`) |
| `call <METHOD> <path> [--props <json>]` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON. For `--props`-style
read commands the JSON object is sent as the query string; for `call` it is the
query string on `GET`/`DELETE` and the request body on `POST`/`PUT`/`PATCH`.

## Examples

```bash
# Company by EDRPOU
ua-opendatabot company 12345678

# Full-text search
ua-opendatabot search --query "ТОВ Ромашка"

# Court decisions for a code, compact output
ua-opendatabot court --props '{"code":"12345678","limit":5}' --raw

# Vehicle by plate
ua-opendatabot vehicle --props '{"number":"AA0000AA"}'

# Create a subscription (billable write — requires --confirm)
ua-opendatabot subscribe --props '{"type":"company","code":"12345678"}' --confirm

# Remove a subscription
ua-opendatabot unsubscribe sub-42 --confirm

# Escape hatch: any endpoint
ua-opendatabot call GET sanctions --props '{"name":"Іванов"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `OPENDATABOT_API_KEY`, bad argument, malformed `--props`)
- `3` confirmation required (a write command run without `--confirm`)

> Endpoint paths follow the documented Opendatabot v3 surface
> (`/company/{code}`, `/search`, `/registration-actions`, `/court-decisions`,
> `/vehicle`, `/realty`, `/sanctions`, `/subscriptions`). Verify exact query
> parameters and the subscription body shape against the official Opendatabot
> API docs before production use.
