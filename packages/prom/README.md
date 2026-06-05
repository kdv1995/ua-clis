# ua-prom

CLI for the **Prom.ua marketplace seller API v1** — products, orders, clients,
payment/delivery options, messages, and groups. Output is JSON on stdout; errors
are JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

Generate a seller API token in the Prom.ua cabinet
(Settings → API / Налаштування → API) and export it. It is sent as a Bearer
token on every request:

```bash
export PROM_API_TOKEN=your-token-here
```

## Commands

| Command | Description |
|---|---|
| `products-list [--limit <n>] [--last-id <id>] [--group-id <id>]` | List products |
| `product-get <id>` | Get one product by id |
| `product-by-external <id>` | Get one product by external (seller) id |
| `products-edit --props '<json-array>' --confirm` | Edit listings (write; needs `--confirm`) |
| `orders-list [--limit <n>] [--last-id <id>] [--status <s>] [--date-from <d>] [--date-to <d>]` | List orders |
| `order-get <id>` | Get one order by id |
| `orders-set-status --ids <comma-list> --status <s> --confirm` | Change order status (write; needs `--confirm`) |
| `clients-list [--limit <n>] [--last-id <id>]` | List clients |
| `client-get <id>` | Get one client by id |
| `payment-options` | List payment options |
| `delivery-options` | List delivery options |
| `messages-list [--limit <n>]` | List messages |
| `groups-list` | List product groups |
| `call <METHOD> <path> [--props '<json>']` | Call any API endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# List the first 50 products
ua-prom products-list --limit 50

# Paginate: pass the last id from the previous page
ua-prom products-list --limit 50 --last-id 123456

# Fetch a single order
ua-prom order-get 987654321

# List new orders since a date
ua-prom orders-list --status received --date-from 2026-01-01

# Edit a listing's price (write — requires --confirm)
ua-prom products-edit --props '[{"id":123,"price":499}]' --confirm

# Accept two orders (status write — requires --confirm)
ua-prom orders-set-status --ids 111,222 --status received --confirm

# Escape hatch: any endpoint, method and props are passed through
ua-prom call GET products/list --props '{"limit":5}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `PROM_API_TOKEN`, missing required arg)
- `3` confirmation required (a write command run without `--confirm`)

> Endpoint paths and the `--props` payload shapes for `products/edit` and
> `orders/set_status` follow the documented Prom.ua API v1 surface. Verify the
> exact request bodies and the set of valid order statuses against the current
> Prom.ua developer documentation before production use.
