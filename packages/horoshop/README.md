# ua-horoshop

CLI for the **Horoshop / Cartum** e-commerce store API — export products, users,
and orders, and import/update products and orders. Output is JSON on stdout;
errors are JSON on stderr with non-zero exit codes, so it composes cleanly in
agent pipelines.

## Auth

Set your store base URL (no trailing slash); the CLI appends the `/api` prefix
automatically:

```bash
export HOROSHOP_DOMAIN=https://yourstore.horoshop.ua
```

Then provide **either** credentials (the CLI calls `POST /api/auth/` and caches
the returned token for the process) **or** a pre-issued token:

```bash
# Option A — credentials
export HOROSHOP_LOGIN=your-login
export HOROSHOP_PASSWORD=your-password

# Option B — token (takes precedence over login/password)
export HOROSHOP_TOKEN=your-token
```

Authenticated endpoints are all POST requests whose JSON body carries a `token`
field; the CLI injects it for you.

## Commands

| Command | Description |
|---|---|
| `login` | Log in and print the issued token |
| `products-export [--props '<json>']` | Export products (`POST /api/export/products/`) |
| `users-export [--props '<json>']` | Export users (`POST /api/users/export/`) |
| `orders-get [--props '<json>']` | Get orders (`POST /api/orders/get/`) |
| `orders-save --props '<json>' --confirm` | Save/update orders (write; needs `--confirm`) |
| `products-import --props '<json>' --confirm` | Import/update products (write; needs `--confirm`) |
| `call <path> [--props '<json>'] --confirm` | POST to any `/api/<path>/` with the token injected (needs `--confirm`) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Get a token
ua-horoshop login

# Export the first page of products as JSON
ua-horoshop products-export --props '{"format":"json","limit":100}'

# Fetch new orders
ua-horoshop orders-get --props '{"status":"new"}'

# Update an order status (write — requires --confirm)
ua-horoshop orders-save --props '{"orders":[{"id":12345,"status_id":2}]}' --confirm

# Import/update products (write — requires --confirm)
ua-horoshop products-import --props '{"products":[{"article":"A1","price":199}]}' --confirm

# Escape hatch: any endpoint, token injected for you
ua-horoshop call orders/get --props '{"status":"done"}' --confirm
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `HOROSHOP_DOMAIN` / login / token)
- `3` confirmation required (a write command run without `--confirm`)

> Endpoint paths and the `{ login, password } -> { response: { token } }` login
> shape follow the documented Horoshop/Cartum API surface. The exact request
> body fields per endpoint (filters for exports, the orders/products payload
> schemas) are account/version specific — verify against your store's official
> API docs before production use.
