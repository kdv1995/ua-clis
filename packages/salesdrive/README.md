# ua-salesdrive

CLI for the **SalesDrive** e-commerce CRM API — list orders, fetch an order, and
create orders. Output is JSON on stdout; errors are JSON on stderr with non-zero
exit codes, so it composes cleanly in agent pipelines.

> ## ⚠️ Set `SALESDRIVE_BASE_URL` to YOUR account domain
>
> SalesDrive is served from a **per-account subdomain**, not a shared host. You
> **must** export `SALESDRIVE_BASE_URL` pointing at your own shop, e.g.
> `https://yourshop.salesdrive.me`. Without it the CLI falls back to
> `https://api.salesdrive.me` only so `--help` works — real calls will not reach
> your data.

## Auth

Two environment variables are required:

```bash
# YOUR account domain (per-account subdomain)
export SALESDRIVE_BASE_URL=https://yourshop.salesdrive.me

# The "form" API key from a SalesDrive form/integration
export SALESDRIVE_FORM_KEY=your-form-key-here
```

The **`form` key** comes from a specific SalesDrive form/integration in your
account settings. It is injected into the JSON body of each request as
`{ "form": "<key>", ... }`.

## Commands

| Command | Description |
|---|---|
| `orders [--props '<json>']` | List orders (`order/list`); `--props` carries `page`/`filter` |
| `order <id>` | Fetch a single order by id (`order/get`) |
| `order-add --props '<json>' --confirm` | Create an order (`order/add`; needs `--confirm`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly (GET/DELETE → query, POST/PUT → body) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# List the second page of orders
ua-salesdrive orders --props '{"page":2}'

# Fetch one order
ua-salesdrive order 12345

# Create an order (chargeable write — requires --confirm)
ua-salesdrive order-add --props '{"products":[{"id":1,"amount":2}]}' --confirm

# Escape hatch: any endpoint/method
ua-salesdrive call POST /api/order/list/ --props '{"page":1}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SALESDRIVE_BASE_URL` / `SALESDRIVE_FORM_KEY`, bad `--props`)
- `3` confirmation required (a write command run without `--confirm`)

> Endpoint and field names follow the documented SalesDrive surface
> (`order/list`, `order/get`, `order/add`). **Verify the exact field names against
> <https://salesdrive.ua/knowledge/api> before production use** — the order
> payload (`data`) is account- and form-specific.
