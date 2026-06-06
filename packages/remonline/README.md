# ua-remonline

CLI for the **RemOnline API** — a Ukrainian repair/retail CRM. Read work orders,
clients and leads, and create leads. Output is JSON on stdout; errors are JSON on
stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Generate an API key in RemOnline (**Settings → API**) and export it:

```bash
export REMONLINE_API_KEY=your-key-here
```

The key is sent as `Authorization: Bearer <key>`. Rate limit is roughly
**3 requests/second**.

> **Auth note:** RemOnline historically exposed a `/token/new?api_key=` exchange
> flow that returns a short-lived token rather than accepting the API key as a
> Bearer token directly. Verify which scheme your account uses before production.
> This CLI assumes Bearer auth; if your account requires token-exchange, the
> generic `call` command covers either flow.

By default the CLI talks to `https://api.remonline.app`; override the host with
the `REMONLINE_BASE_URL` env var.

## Commands

| Command | Description |
|---|---|
| `orders [--props '<json>']` | List work orders (GET /orders/; query: `page`, `branch_id`, ...) |
| `order <id>` | Fetch a single work order (GET /orders/{id}) |
| `clients [--props '<json>']` | List clients (GET /clients/) |
| `leads [--props '<json>']` | List leads (GET /leads/) |
| `lead-create --props '<json>' --confirm` | Create a lead (POST /leads/; needs `--confirm`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly (method: GET\|POST\|PUT\|DELETE) |

Add `--raw` to any command for compact single-line JSON. For `call`, GET/DELETE
send `--props` as the query string; POST/PUT send it as a JSON body.

## Examples

```bash
# List work orders for a branch
ua-remonline orders --props '{"page":1,"branch_id":12}'

# Fetch one work order
ua-remonline order 12345

# List clients
ua-remonline clients --props '{"page":1}'

# Create a lead (stateful — requires --confirm)
ua-remonline lead-create --props '{"name":"Іван","phone":"+380000000000"}' --confirm

# Escape hatch: any documented endpoint (e.g. the token-exchange flow)
ua-remonline call GET /token/new --props '{"api_key":"your-key"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `REMONLINE_API_KEY`)
- `3` confirmation required (a write command run without `--confirm`)
