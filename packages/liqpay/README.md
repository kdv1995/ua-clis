# ua-liqpay

CLI for the **LiqPay** payments API — the signed "form" API. Output is JSON on
stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

LiqPay requests are a `{ data, signature }` pair where `data` is the base64 of a
JSON params object and `signature` is `base64( sha1( private_key + data +
private_key ) )`. This CLI builds and signs that pair for you.

## Auth

Get your merchant keys from the LiqPay cabinet (Settings → API keys) and export
them (use sandbox keys for testing):

```bash
export LIQPAY_PUBLIC_KEY=your-public-key
export LIQPAY_PRIVATE_KEY=your-private-key
```

Credentials are read lazily, so `--help` works without them.

## Commands

| Command | Description |
|---|---|
| `status --order-id <id>` | Look up payment status for a merchant order |
| `refund --order-id <id> --amount <a> --confirm` | Refund an order (moves money; needs `--confirm`) |
| `sign --props '<json>'` | Offline: print `{ data, signature }` for any params |
| `checkout --props '<json>'` | Offline: print `{ data, signature, url }` for hosted checkout |
| `request <action> --props '<json>'` | Generic escape hatch: call any LiqPay action |

Add `--raw` to any command for compact single-line JSON.

### Generic `request` is unguarded

`request` performs an arbitrary server-server action and is **not** behind
`--confirm`. Some LiqPay actions move money (`refund`, `hold_completion`,
`capture`, `p2pcredit`, `mpi`, …). Only pass actions you intend to execute. For
refunds, prefer the dedicated `refund` command, which requires `--confirm`.

## Examples

```bash
# Payment status for an order
ua-liqpay status --order-id order-1

# Build a hosted-checkout redirect (no network) — open `url` in a browser
ua-liqpay checkout --props '{"amount":100,"currency":"UAH","order_id":"order-1","description":"Order 1"}'

# Sign an arbitrary params object offline (e.g. for your own form/webhook check)
ua-liqpay sign --props '{"action":"status","order_id":"order-1"}'

# Refund 50 UAH (requires --confirm)
ua-liqpay refund --order-id order-1 --amount 50 --confirm

# Escape hatch: any documented action
ua-liqpay request data --props '{"order_id":"order-1"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `LIQPAY_PUBLIC_KEY` / `LIQPAY_PRIVATE_KEY`, bad `--props`)
- `3` confirmation required (a money-moving command run without `--confirm`)

> The signing scheme and `/api/request` + `/api/3/checkout` endpoints follow the
> long-stable LiqPay API v3 surface. Verify exact action names and required
> params (e.g. `currency`, `description`, `rro_info`) against the current LiqPay
> developer docs before production use.
