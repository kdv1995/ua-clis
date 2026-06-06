# ua-delivery

CLI for the **Delivery (delivery-auto.com)** courier API — reference cities and
warehouses, delivery cost calculation, shipment tracking, and receipt (TTN)
creation. Output is JSON on stdout; errors are JSON on stderr with non-zero exit
codes, so it composes cleanly in agent pipelines.

Reference data, cost calculation, and tracking are **public** and need no
credentials. Receipt creation is a **signed write** (HMAC-SHA256).

## Auth

Take the API public and secret keys from your Delivery-Auto personal cabinet and
export them. They are only required for signed write/account methods
(`receipt-create`); the public endpoints work without them:

```bash
export DELIVERY_PUBLIC_KEY=your_public_key
export DELIVERY_SECRET_KEY=your_secret_key
export DELIVERY_BASE_URL=https://www.delivery-auto.com   # optional override
```

On signed requests the service serializes the request payload, computes
`signature = HMAC-SHA256(secretKey, payload)` in hex, and attaches both the
`publicKey` and the `signature` to the body.

## Commands

| Command | Description |
|---|---|
| `cities [--props '<json>']` | List/search reference cities (public) |
| `warehouses [--props '<json>']` | List/search reference warehouses (public) |
| `calculate --props '<json>'` | Calculate delivery cost (PostReceiptCalculate, public) |
| `tracking <number>` | Track a shipment by its number (public) |
| `receipt-create --props '<json>' --confirm` | Create a receipt/TTN — signed write, needs `--confirm` (PostCreateReceipts) |
| `call <method> <path> [--props '<json>']` | Send any HTTP method to any path with raw JSON |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Search reference cities (public)
ua-delivery cities --props '{"FindByString":"Kyiv"}'

# List warehouses for a city (public)
ua-delivery warehouses --props '{"cityId":5}'

# Calculate delivery cost (public)
ua-delivery calculate --props '{"citySender":"1","cityRecipient":"2","weight":3,"cost":500}'

# Track a shipment (public)
ua-delivery tracking 20450000000000

# Create a receipt/TTN (signed; requires --confirm)
ua-delivery receipt-create --confirm --props '{
  "citySender": "1",
  "cityRecipient": "2",
  "weight": 3,
  "cost": 500
}'

# Escape hatch: any method/path
ua-delivery call GET /api/v4/Public/cities --props '{"FindByString":"Lviv"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `DELIVERY_SECRET_KEY` / `DELIVERY_PUBLIC_KEY` on a signed call, or malformed `--props`)
- `3` confirmation required (a write command run without `--confirm`)

> Base URL (`https://www.delivery-auto.com`), the `/api/v4/Public/` path prefix,
> the exact v4 method names (`PostReceiptCalculate`, `PostCreateReceipts`,
> cities/warehouses/tracking), and the signed-payload serialization follow the
> Delivery-Auto public API. Verify the exact v4 method names and signing scheme
> against the current official documentation
> (https://www.delivery-auto.com/en-US/Home/Api) before production use.
