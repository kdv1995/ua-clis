# Security policy

These CLIs handle real credentials (bank, payment, fiscal and CRM tokens).

- Credentials are read only from environment variables at command time and are never written to disk or logs by the CLIs.
- Commands that move money or change order/shipment state refuse to run without `--confirm` (exit code `3`).

## Reporting a vulnerability

Please **do not** open a public issue. Use GitHub's
[private vulnerability reporting](../../security/advisories/new) for this repository.
You should get a reply within 7 days.
