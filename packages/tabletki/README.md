# ua-tabletki

CLI for the **Tabletki.ua ReserveAPI** — the order/reservation fulfillment
surface for a pharmacy connected to the Tabletki.ua marketplace. Output is JSON
on stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

> This is an **order-fulfillment API for a connected pharmacy**, not a public
> drug-price/availability API. Credentials are issued per pharmacy.

## Auth

The API uses HTTP Basic auth with per-pharmacy credentials (login + password):

```bash
export TABLETKI_LOGIN=your-pharmacy-login
export TABLETKI_PASSWORD=your-pharmacy-password
# Optional: override the API base URL
export TABLETKI_BASE_URL=https://reserve.tabletki.ua
```

## Commands

| Command | Description |
|---|---|
| `orders [--props '<json>']` | List new orders (`GET /api/Orders`) |
| `orders-by-date <branchId> <dateStr>` | List orders for a branch on a date (`GET /api/OrdersByDate/{branchID}/{dateStr}`) |
| `status-set --props '<json>' --confirm` | Update an order status (`POST /api/Orders/newStatus`) — **write** |
| `delivery-services` | List available delivery services (`GET /api/Delivery/services`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly |

`status-set` performs a real write against a customer's order and is gated
behind `--confirm`. Its `--props` payload is `{ orderId, status, ... }`.

For `call`, `GET`/`DELETE` send `--props` as the query string; other methods
send it as a JSON body.

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# List new orders
ua-tabletki orders

# Orders for a branch on a given date
ua-tabletki orders-by-date 12345 2026-06-06

# Mark an order's status (chargeable/real write — must confirm)
ua-tabletki status-set --props '{"orderId":"ORD-1","status":5}' --confirm

# Available delivery services
ua-tabletki delivery-services

# Escape hatch: hit any endpoint directly
ua-tabletki call GET /api/Delivery/status --props '{"orderId":"ORD-1"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `TABLETKI_LOGIN` / `TABLETKI_PASSWORD`, bad `--props` JSON)
- `3` refused write (re-run with `--confirm`)

> Endpoint and parameter names follow the Tabletki.ua ReserveAPI surface.
> Verify exact paths and payloads against the current documentation at
> <https://docs.tabletki.ua> before production use.
