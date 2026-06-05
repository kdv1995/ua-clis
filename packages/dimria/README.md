# ua-dimria

CLI for the **DIM.RIA real-estate developers API** (RIA developers) — listing
info, search, average-price analytics, and geo dictionaries. Output is JSON on
stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

This CLI is **read-only**: it covers lookup, search, and analytics. DIM.RIA has
no publish API for real-estate ads — publishing is done via XML import — so
there are no write/`--confirm` commands here.

## Auth

Request an API key in the RIA developer cabinet and export it. The key is sent
as the `api_key` query parameter on every request:

```bash
export DIMRIA_API_KEY=your-key-here
# AUTORIA_API_KEY is accepted as a fallback (RIA issues one key across its APIs):
# export AUTORIA_API_KEY=your-key-here
```

## Commands

| Command | Description |
|---|---|
| `info <id>` | Fetch a single listing by id (`GET /dom/info/{id}`) |
| `search --props '<json>'` | Search listings (`GET /dom/search`); params from JSON |
| `average-price --props '<json>'` | Average-price analytics (`GET /dom/average_price`) |
| `states` | List states/regions dictionary (`GET /dom/states`) |
| `cities <stateId>` | List cities for a state (`GET /dom/cities/{stateId}`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# A single listing
ua-dimria info 12345

# Search: 1-room apartments to rent in a given state (params per the docs)
ua-dimria search --props '{"category":1,"realty_type":2,"operation_type":3,"state_id":10,"page":0}'

# Average price for a region/realty type (freemium)
ua-dimria average-price --props '{"state_id":10,"realty_type":2,"operation_type":1}'

# Dictionaries: find a state id, then its cities
ua-dimria states
ua-dimria cities 10

# Escape hatch: any documented endpoint (e.g. the alternative price endpoint)
ua-dimria call GET /dom/price --props '{"state_id":10}'
```

For `call`, `--props` becomes query params for `GET`/`DELETE` and a JSON body
for other methods; `api_key` is always added automatically.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `DIMRIA_API_KEY`/`AUTORIA_API_KEY`, bad args)
- `3` confirmation required — not used here; this CLI is read-only

> The `info`/`states`/`cities` paths follow the documented DIM.RIA surface, but
> the exact `search`/`average_price`/dictionary parameter names and the choice
> between `/dom/average_price` and `/dom/price` vary by plan. Verify them against
> the current RIA developer portal (https://developers.ria.com) before
> production use, and reach for the generic `call` command for anything else.
