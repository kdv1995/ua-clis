# ua-ukrposhta

CLI for the **Ukrposhta eCom API** — addresses, clients, shipments, and shipment
groups. Output is JSON on stdout; errors are JSON on stderr with non-zero exit
codes, so it composes cleanly in agent pipelines.

## Auth

Tokens are issued per Ukrposhta eCom contract (sandbox and production are
separate). Export the Bearer token used on every call, and — for endpoints that
operate on a counterparty — the counterparty token:

```bash
export UKRPOSHTA_BEARER=your-bearer-token   # sent as Authorization: Bearer <...>
export UKRPOSHTA_TOKEN=your-counterparty-token  # sent as ?token=<...> where required
# optional base URL override (defaults to the value below)
export UKRPOSHTA_BASE_URL=https://www.ukrposhta.ua/ecom/0.0.1
```

`UKRPOSHTA_BEARER` is required for almost every call and is read lazily, so
`--help` works without any credentials configured. `UKRPOSHTA_TOKEN` is only read
by commands that need it (currently `shipment-group-count`).

## Commands

| Command | Description |
|---|---|
| `doc` | Get the latest docs text (`GET /doc`) |
| `api-docs` | Get the Swagger JSON spec (`GET /api-docs`) |
| `address-get <addressId>` | Get an address (`GET /addresses/{id}`) |
| `address-create --props '<json>' --confirm` | Create an address (`POST /addresses`) |
| `client-create --props '<json>' --confirm` | Create a client (`POST /clients`) |
| `shipment-create --props '<json>' --confirm` | Create a shipment (`POST /shipments`; chargeable) |
| `shipment-get <shipmentUuid>` | Get a shipment (`GET /shipments/{uuid}`) |
| `shipment-group-create --props '<json>' --confirm` | Create a shipment group (`POST /shipment-groups`) |
| `shipment-group-count <shipmentGroupUuid>` | Count shipments in a group (uses `?token=`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly (method in GET/POST/PUT/DELETE) |

Add `--raw` to any command for compact single-line JSON. Write commands
(`*-create`) require `--confirm`; without it they exit with code `3` and make no
network call.

## Examples

```bash
# Read-only discovery
ua-ukrposhta api-docs --raw
ua-ukrposhta address-get 0d4b8b2a-...

# Create a client, then a shipment (both require --confirm)
ua-ukrposhta client-create --props '{"name":"ТОВ Приклад","firstName":"Іван"}' --confirm
ua-ukrposhta shipment-create --props '{"sender":{"uuid":"..."},"recipient":{"uuid":"..."},"weight":1000}' --confirm

# Inspect a shipment and a group's count (count needs UKRPOSHTA_TOKEN)
ua-ukrposhta shipment-get 9f1c...
ua-ukrposhta shipment-group-count 7ab3...

# Escape hatch: any endpoint, any method
ua-ukrposhta call GET addresses/0d4b8b2a-...
ua-ukrposhta call POST clients --props '{"name":"Acme"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `UKRPOSHTA_BEARER` / `UKRPOSHTA_TOKEN`, bad argument)
- `3` confirmation required (a write command run without `--confirm`)

> The Ukrposhta eCom API is contract-gated — sandbox and production tokens are
> issued per contract, and the exact request/response shapes evolve. Verify the
> precise endpoints and payloads against the live Swagger at
> `/ecom/0.0.1/api-docs` before production use.
