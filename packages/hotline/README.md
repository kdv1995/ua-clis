# ua-hotline

CLI for the **Hotline.ua** price-comparison merchant **Auction Bids API** — view
current bids, see recommended bids, set bids, and delete bids. This is a **bid
management** API only: there is no public product-catalog read API. Output is
JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

## Auth

Get your merchant token from the Hotline.ua merchant dashboard. It is sent as
the `auth_token` query param on **every** request:

```bash
export HOTLINE_TOKEN=your-token-here
```

Optionally override the API base URL (defaults to `https://hotline.ua/api/v1`):

```bash
export HOTLINE_BASE_URL=https://hotline.ua/api/v1   # optional
```

## Commands

| Command | Description |
|---|---|
| `bids [--props '<json>']` | List current bids (GET `/bids/`) |
| `advices [--props '<json>']` | List recommended bids (GET `/offers/advices`) |
| `bid-set --props '<json>' --confirm` | Set bids (POST `/bids/`) — requires `--confirm` |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`bid-set` changes live auction bids and affects spend, so it is a **write** and
requires `--confirm`. To delete a bid, use the generic `call` escape hatch:
`ua-hotline call DELETE /bids/123`.

## Examples

```bash
# Current bids
ua-hotline bids
ua-hotline bids --props '{"page":1}'

# Recommended bids
ua-hotline advices

# Set bids (write — requires --confirm)
ua-hotline bid-set --props '{"items":[{"itemId":1,"bid":12.5}]}' --confirm

# Delete a bid via the escape hatch
ua-hotline call DELETE /bids/123

# Escape hatch: any endpoint, any method
ua-hotline call GET /offers/advices --props '{"limit":10}'
```

## Rate limits

The API allows 5 requests/second and 300 requests/minute. These limits are
documented for reference only — this CLI does not enforce them client-side.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `HOTLINE_TOKEN` or a missing argument)
- `3` confirmation required (e.g. `bid-set` without `--confirm`)

> Endpoint paths follow the published Hotline merchant Auction Bids API surface.
> The exact `bid-set` payload is account-specific — verify it against the
> current merchant documentation before production use.
