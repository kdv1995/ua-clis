# ua-rozetka

CLI for the **Rozetka Marketplace** seller API — authentication, item catalogue
search, orders, and reference data. Output is JSON on stdout; errors are JSON on
stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Token-based. Either provide a pre-issued 24h Bearer token:

```bash
export ROZETKA_TOKEN=your-24h-token
```

…or let the CLI log in for you (the password is base64-encoded before sending,
and the resulting token is cached for the lifetime of the process):

```bash
export ROZETKA_USERNAME=seller@example.com
export ROZETKA_PASSWORD=your-password
```

When `ROZETKA_TOKEN` is set it takes precedence over username/password login.
All authenticated calls send `Authorization: Bearer {token}`.

## Commands

| Command | Description |
|---|---|
| `login` | Log in and print the `access_token` |
| `items-search [--page <n>] [--active <0\|1>] [--sort <field>] [--name <q>] [--text <q>] [--catalog <id>] [--price-from <n>] [--price-to <n>]` | Search the item catalogue |
| `order-get <id>` | Fetch a single order |
| `order-update <id> --props '<json>' --confirm` | Edit an order's purchase lines (needs `--confirm`) |
| `business-types` | List seller business types |
| `logout` | Invalidate the current session token |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly (auto-authenticated) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Obtain a token (uses ROZETKA_USERNAME / ROZETKA_PASSWORD)
ua-rozetka login

# Search active items on page 1 matching a name
ua-rozetka items-search --active 1 --name "навушники" --page 1

# Inspect an order
ua-rozetka order-get 123456

# Edit an order's purchases (chargeable: requires --confirm)
ua-rozetka order-update 123456 --props '{"purchases":[{"id":987,"quantity":2}]}' --confirm

# Reference data
ua-rozetka business-types

# Escape hatch: any endpoint, auto-authenticated
ua-rozetka call GET items/search --props '{"page":1,"item_active":1}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing credentials or a required argument)
- `3` confirmation required (a write command run without `--confirm`)

> Base URL (`https://api.seller.rozetka.com.ua`), the `/sites` login flow
> (base64 password, `access_token` in the response), and the order/items
> endpoint shapes follow the documented Rozetka seller API. Verify exact field
> names and the `order-update` body against the current official documentation
> before production use.
