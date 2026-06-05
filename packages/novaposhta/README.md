# ua-novaposhta

CLI for the **Nova Poshta API 2.0** — tracking, address directories, price
calculation, and waybill management. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Generate a free API key in the Nova Poshta business cabinet
(Settings → Security → API) and export it:

```bash
export NOVA_POSHTA_API_KEY=your-key-here
```

## Commands

| Command | Description |
|---|---|
| `track <numbers...>` | Track parcels by tracking number(s) |
| `cities [--find <q>] [--limit <n>]` | List/search cities |
| `settlements <query> [--limit <n>]` | Fuzzy settlement search |
| `warehouses [--city-ref <ref>] [--city-name <name>] [--find <q>]` | Branches for a city |
| `price --city-sender <ref> --city-recipient <ref> --weight <kg> --cost <uah>` | Calculate delivery price |
| `waybill-list [--from <date>] [--to <date>] [--page <n>]` | List created waybills |
| `waybill-create --props '<json>' --confirm` | Create a waybill (chargeable; needs `--confirm`) |
| `waybill-delete <refs...> --confirm` | Delete waybills (needs `--confirm`) |
| `call <Model> <method> [--props '<json>']` | Call any API model/method directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Track a parcel
ua-novaposhta track 59000000000000

# Find a city Ref, then list its warehouses
ua-novaposhta cities --find "Львів" --limit 1
ua-novaposhta warehouses --city-name "Львів" --find "№1"

# Price a 2 kg / 500 UAH shipment between two city Refs
ua-novaposhta price --city-sender <ref> --city-recipient <ref> --weight 2 --cost 500

# Escape hatch: any documented method
ua-novaposhta call Common getCargoTypes
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `NOVA_POSHTA_API_KEY`)
- `3` confirmation required (a write/charge command run without `--confirm`)

> Endpoint/method names follow the long-stable Nova Poshta API 2.0 surface.
> Verify exact `methodProperties` against the current developer portal before
> production use.
