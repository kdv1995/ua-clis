# ua-keycrm

CLI for the **KeyCRM OpenAPI** (v1) — a Ukrainian-origin e-commerce CRM.
Read orders, buyers, products and pipeline cards, and create orders. Output is
JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

## Auth

Generate an API token in KeyCRM (**Settings → API**) and export it:

```bash
export KEYCRM_API_TOKEN=your-token-here
```

The token is sent as `Authorization: Bearer <token>`. Rate limit is roughly
**60 requests/minute**.

By default the CLI talks to `https://openapi.keycrm.app/v1`; override the host
with the `KEYCRM_BASE_URL` env var.

## Commands

| Command | Description |
|---|---|
| `orders [--props '<json>']` | List orders (GET /order; query: `limit`, `page`, `filter[...]`) |
| `order <id>` | Fetch a single order (GET /order/{id}) |
| `buyers [--props '<json>']` | List buyers (GET /buyer) |
| `products [--props '<json>']` | List products (GET /products) |
| `cards [--props '<json>']` | List pipeline cards (GET /pipelines/cards) |
| `order-create --props '<json>' --confirm` | Create an order (POST /order; needs `--confirm`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly (method: GET\|POST\|PUT\|DELETE) |

Add `--raw` to any command for compact single-line JSON. For `call`, GET/DELETE
send `--props` as the query string; POST/PUT send it as a JSON body.

## Examples

```bash
# List the 20 most recent orders
ua-keycrm orders --props '{"limit":20,"page":1}'

# Filter orders by status
ua-keycrm orders --props '{"filter[status_id]":2}'

# Fetch one order
ua-keycrm order 12345

# Create an order (chargeable/stateful — requires --confirm)
ua-keycrm order-create --props '{"source_id":1,"buyer":{"full_name":"Іван"}}' --confirm

# Escape hatch: any documented endpoint
ua-keycrm call GET /pipelines/cards --props '{"limit":50}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `KEYCRM_API_TOKEN`)
- `3` confirmation required (a write command run without `--confirm`)
