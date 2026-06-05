# ua-autoria

CLI for the **AUTO.RIA** automotive marketplace (RIA developers API) — ad info,
search, VIN/plate lookup, average-price statistics, and category/mark/model
dictionaries. This is a **read-only** data API. Output is JSON on stdout; errors
are JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

Create an application in the AUTO.RIA developers cabinet
(<https://developers.ria.com>) to get an API key. It is sent as the `api_key`
query param on **every** request:

```bash
export AUTORIA_API_KEY=your-key-here
```

Some endpoints (e.g. `ad`, `ad-options`) also require an account id. When set it
is automatically attached as the `user_id` query param on every request:

```bash
export AUTORIA_USER_ID=your-user-id   # optional
```

## Commands

| Command | Description |
|---|---|
| `info <autoId>` | Ad info (GET `/auto/info?auto_id=...`) |
| `ad <advertisementId>` | Basic ad info (GET `/auto/used/autos/{id}`, needs `user_id`) |
| `ad-options <advertisementId>` | Ad options (GET `/auto/used/autos/{id}/options`, needs `user_id`) |
| `vin --props '<json>'` | VIN/plate lookup (POST `/auto/params/by/vin-code/`) |
| `average-price --props '<json>'` | Average price stat (POST `/auto/statistic-avarage-price/`) |
| `search [--props '<json>']` | Search ads (GET `/auto/search`) with query from JSON |
| `categories` | List vehicle categories (GET `/auto/categories`) |
| `marks <categoryId>` | Marks for a category (GET `/auto/categories/{id}/marks`) |
| `models <categoryId> <markId>` | Models for a mark (GET `.../marks/{markId}/models`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`vin` and `average-price` are paid lookups but read-only (no state change), so
they require no confirmation — only a JSON `--props` body.

## Examples

```bash
# Ad info by auto id (freemium)
ua-autoria info 30354823

# Dictionaries: categories -> marks -> models
ua-autoria categories
ua-autoria marks 1
ua-autoria models 1 79

# Search (query params per RIA docs, supplied as JSON)
ua-autoria search --props '{"category_id":1,"marka_id":79,"page":0}'

# Average price for a model
ua-autoria average-price --props '{"langId":4,"period":1,"params":{"categoryId":1,"brandId":79,"modelId":1085}}'

# VIN/plate lookup
ua-autoria vin --props '{"langId":4,"period":1,"params":{"omniId":"..."}}'

# Escape hatch: any endpoint, any method
ua-autoria call GET /auto/info --props '{"auto_id":"30354823"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `AUTORIA_API_KEY` or a missing argument)
- `3` confirmation required (not used by this CLI — everything is read-only)

> Endpoint paths follow the published RIA developers API surface. The exact
> request body for `vin`/`average-price` and the full `search` parameter set are
> category-specific — verify them against the current developer portal at
> <https://developers.ria.com> before production use.
