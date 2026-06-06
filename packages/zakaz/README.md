# ua-zakaz

CLI for **Zakaz.ua** — read-only grocery catalogs of major Ukrainian chains
(Auchan, METRO, Novus, Varus). Exposes store listings, category trees, product
catalogs with prices, and delivery slots. Output is JSON on stdout; errors are
JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

None. The Zakaz.ua stores API is read-only and requires no authentication.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `ZAKAZ_BASE_URL` | no | `https://stores-api.zakaz.ua` | Override the stores API root (e.g. for staging) |

## Commands

| Command | Description |
|---|---|
| `stores` | List all known stores |
| `store <id>` | Fetch a single store by id |
| `categories <storeId>` | List the category tree for a store |
| `products <storeId> [--props '<json>']` | List products; props (e.g. `category`, `page`) forwarded as query |
| `slots <storeId>` | Fetch the delivery schedule (slots) plan for a store |
| `call <path> [--props '<json>']` | GET any path on the stores API directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# List stores and their ids
ua-zakaz stores

# A single store
ua-zakaz store 48215631

# Category tree for a store
ua-zakaz categories 48215631

# Products in a category, paginated (props forwarded as query params)
ua-zakaz products 48215631 --props '{"category":"4347503","page":1}'

# Delivery slots
ua-zakaz slots 48215631

# Escape hatch: any path on the stores API
ua-zakaz call /stores/48215631/products/ --props '{"page":2}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props` JSON)

> This wraps a **semi-public** API: Zakaz.ua publishes no formal API docs, so
> endpoint shapes and stability are not guaranteed. Verify behavior against the
> live API before relying on it, and treat all data as **read-only**.
