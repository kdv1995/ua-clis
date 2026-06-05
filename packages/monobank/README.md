# ua-monobank

CLI for the **monobank acquiring (Merchant) API** — payment invoices, refunds,
statements, and saved-card wallets. Output is JSON on stdout; errors are JSON on
stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

> Amounts are always in the **minor unit (kopiykas)** — e.g. `4200` = 42.00 UAH.

## Auth

Generate a merchant token in the monobank web cabinet
(Settings → For developers, or via your acquiring contract) and export it. It is
sent as the `X-Token` header on every request:

```bash
export MONOBANK_TOKEN=your-token-here
```

## Commands

| Command | Description |
|---|---|
| `invoice-create --amount <kopiykas> [--ccy <code>] [--reference <r>] [--destination <t>] [--props <json>]` | Create a payment invoice (returns `invoiceId`, `pageUrl`) |
| `invoice-status <invoiceId>` | Get an invoice status |
| `invoice-cancel <invoiceId> [--amount <kopiykas>] --confirm` | Refund a paid invoice (money movement; needs `--confirm`) |
| `invoice-remove <invoiceId> --confirm` | Invalidate an unpaid invoice (write; needs `--confirm`) |
| `payment-info <invoiceId>` | Card payment details for an invoice |
| `details` | Merchant details |
| `statement --from <unix> [--to <unix>]` | List settled payments for a period |
| `wallet-payment --props '<json>' --confirm` | Charge a saved card (money movement; needs `--confirm`) |
| `wallet-list <walletId>` | List saved cards for a wallet |
| `call <METHOD> <path> [--props '<json>']` | Call any merchant endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`--ccy` defaults to `980` (UAH). For `call`, `--props` becomes the query string
for `GET`/`DELETE` and the JSON body for other methods.

## Examples

```bash
# Create a 42.00 UAH invoice with an order reference
ua-monobank invoice-create --amount 4200 --reference order-42 --destination "Order #42"

# Check its status, then fetch card payment details
ua-monobank invoice-status 2210012345
ua-monobank payment-info 2210012345

# Add a redirect/webhook via the extra --props object
ua-monobank invoice-create --amount 1000 \
  --props '{"redirectUrl":"https://shop/ok","webHookUrl":"https://shop/hook","validity":3600}'

# Refund 5.00 UAH of a paid invoice (guarded)
ua-monobank invoice-cancel 2210012345 --amount 500 --confirm

# Settlement statement for a time window (UTC Unix seconds)
ua-monobank statement --from 1700000000 --to 1700100000

# Charge a saved card (guarded)
ua-monobank wallet-payment --props '{"walletId":"w-1","amount":1000,"ccy":980,"cardToken":"..."}' --confirm

# Escape hatch: any documented endpoint
ua-monobank call GET /api/merchant/details
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `MONOBANK_TOKEN` or a required arg)
- `3` confirmation required (a refund/charge/write command run without `--confirm`)

> Base URL and endpoint paths follow the public monobank Merchant API
> (`https://api.monobank.ua/api/merchant/*`). Verify exact request/response field
> names — especially the `wallet/payment` body — against the current monobank API
> docs (https://api.monobank.ua/docs) before production use.
