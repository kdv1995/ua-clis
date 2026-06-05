# ua-wayforpay

CLI for the **WayForPay payments API** — order status, transaction history,
refunds, and invoice management. Requests are HMAC_MD5-signed JSON sent to a
single `POST /api` endpoint. Output is JSON on stdout; errors are JSON on stderr
with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Take the `merchantAccount` and `secretKey` from your WayForPay merchant cabinet
and export them. Set `WAYFORPAY_DOMAIN` (your `merchantDomainName`) if you create
invoices:

```bash
export WAYFORPAY_MERCHANT_ACCOUNT=your_merchant_login
export WAYFORPAY_SECRET_KEY=your_secret_key
export WAYFORPAY_DOMAIN=example.com   # optional, needed for invoice-create
```

Every request carries a `merchantSignature = HMAC_MD5(secretKey, fieldsJoinedBySemicolon)`
in hex. The field order is fixed per `transactionType` (see the WayForPay docs);
the service computes it for you.

## Commands

| Command | Description |
|---|---|
| `status <orderReference>` | Order status (CHECK_STATUS) |
| `transactions --from <ts> --to <ts>` | Transactions in a Unix-timestamp range (TRANSACTION_LIST) |
| `refund --order <ref> --amount <a> --currency <c> --confirm` | Refund an order — moves money, needs `--confirm` (REFUND) |
| `invoice-create --props '<json>' --confirm` | Create an invoice, needs `--confirm` (CREATE_INVOICE) |
| `invoice-remove <orderReference> --confirm` | Remove an invoice, needs `--confirm` (REMOVE_INVOICE) |
| `call <transactionType> --props '<json>'` | Send any transactionType with raw JSON fields |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Check an order's status
ua-wayforpay status ORDER-1700000000

# List transactions for a day (Unix seconds)
ua-wayforpay transactions --from 1700000000 --to 1700086400

# Refund 100 UAH (guarded; requires --confirm)
ua-wayforpay refund --order ORDER-1700000000 --amount 100 --currency UAH --confirm

# Create an invoice from a JSON payload (guarded)
ua-wayforpay invoice-create --confirm --props '{
  "orderReference": "ORDER-1700000000",
  "orderDate": 1700000000,
  "amount": 300,
  "currency": "UAH",
  "productName": ["Book", "Pen"],
  "productCount": [2, 1],
  "productPrice": [100, 100]
}'

# Remove an invoice (guarded)
ua-wayforpay invoice-remove ORDER-1700000000 --confirm

# Escape hatch: any transactionType (supply your own merchantSignature)
ua-wayforpay call CHECK_STATUS --props '{"orderReference":"ORDER-1","merchantSignature":"<hex>"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `WAYFORPAY_MERCHANT_ACCOUNT` / `WAYFORPAY_SECRET_KEY`)
- `3` confirmation required (a money/write command run without `--confirm`)

> Base URL (`https://api.wayforpay.com/api`), transaction types, and the exact
> signature field order per `transactionType` follow the long-stable WayForPay
> JSON API. Verify these against the current official WayForPay documentation
> before production use.
