# ua-sat

CLI for the **SAT (Transport Company SAT)** courier API — reference data
(cities/branches), cost calculation, shipment tracking, and waybill creation.
Output is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so
it composes cleanly in agent pipelines.

## Auth

The API key is issued by SAT after self-serve registration on the developer
portal (<https://www.sat.ua/clients/api/>; contact `devportal@sat.ua`). Export
it before running:

```bash
export SAT_API_KEY=your-key-here
# optional: point at a different host (defaults to https://www.sat.ua)
export SAT_BASE_URL=https://www.sat.ua
```

The key is read lazily, so `--help` works without it. It is injected as the
`apiKey` query parameter on GET/DELETE requests and merged into the JSON body on
POST/PUT requests.

## Commands

| Command | Description |
|---|---|
| `references [--props '<json>']` | Fetch reference data (cities/branches) |
| `calculate --props '<json>'` | Calculate delivery cost |
| `tracking <number>` | Track a shipment by number |
| `waybill-create --props '<json>' --confirm` | Create a waybill (chargeable; needs `--confirm`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Reference data
ua-sat references --props '{"region":"Київська"}'

# Calculate a delivery cost
ua-sat calculate --props '{"cityFrom":"Київ","cityTo":"Львів","weight":2}'

# Track a shipment
ua-sat tracking SAT0000000001

# Create a waybill (chargeable — requires --confirm)
ua-sat waybill-create --props '{"...":"..."}' --confirm

# Escape hatch: any documented method (apiKey added automatically —
# to the query for GET/DELETE, to the body for POST/PUT)
ua-sat call GET /clients/api/cities --props '{"region":"Одеська"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SAT_API_KEY`, bad `--props` JSON)
- `3` confirmation required (a write/charge command run without `--confirm`)

> The endpoint method paths and parameter names used by the typed commands
> (`/clients/api/cities`, `/clients/api/calculate`, `/clients/api/tracking`,
> `/clients/api/waybill`) should be confirmed against the current SAT developer
> portal (<https://www.sat.ua/clients/api/methods/>). The generic `call` command
> covers any untyped or renamed method.
