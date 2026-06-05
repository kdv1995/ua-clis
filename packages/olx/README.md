# ua-olx

CLI for the **OLX Partner API** — classifieds management: adverts, categories,
location directories, messaging, account balance, and statistics. Output is JSON
on stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

## Auth

OAuth2. Provide **either** a pre-issued access token, **or** OAuth2 client
credentials and let the CLI mint a token via the `client_credentials` grant:

```bash
# Option A: use an access token directly
export OLX_ACCESS_TOKEN=your-access-token

# Option B: client_credentials (token minted + cached automatically)
export OLX_CLIENT_ID=your-client-id
export OLX_CLIENT_SECRET=your-client-secret
```

When using client credentials the CLI POSTs to
`https://www.olx.ua/api/open/oauth/token` with
`grant_type=client_credentials` and `scope="v2 read write"`, then sends
`Authorization: Bearer <token>` and `Version: 2.0` on every authenticated call.

> The OLX Partner API requires **approved-partner** access, and the app acts on
> behalf of the authorizing user.

## Commands

| Command | Description |
|---|---|
| `me` | Authenticated user (`GET /users/me`) |
| `categories` | List categories (`GET /categories`) |
| `category-attributes <id>` | Attributes for a category |
| `cities` | List cities (`GET /cities`) |
| `adverts-list [--offset <n>] [--limit <n>] [--category-id <id>] [--status <s>]` | List your adverts |
| `advert-get <id>` | Show one advert |
| `advert-create --props '<json>' --confirm` | Create an advert (write; needs `--confirm`) |
| `advert-update <id> --props '<json>' --confirm` | Update an advert (write; needs `--confirm`) |
| `advert-delete <id> --confirm` | Delete an advert (write; needs `--confirm`) |
| `advert-command <id> <activate\|deactivate\|finish> --confirm` | Change advert status (needs `--confirm`) |
| `messages-list <threadId> [--offset <n>] [--limit <n>]` | List thread messages |
| `message-send <threadId> --text <t> --confirm` | Send a message (write; needs `--confirm`) |
| `balance` | Account balance (`GET /users/me/account-balance`) |
| `advert-stats <id>` | Advert statistics |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Who am I?
ua-olx me

# Browse categories, then a category's attributes
ua-olx categories
ua-olx category-attributes 1953

# List active adverts, page 2 of 20
ua-olx adverts-list --status active --limit 20 --offset 20

# Create an advert (chargeable / publishes a listing — guarded)
ua-olx advert-create --props '{"title":"Sofa","category_id":1953,"price":{"value":1500,"currency":"UAH"}}' --confirm

# Deactivate a live advert
ua-olx advert-command 123456 deactivate --confirm

# Reply in a conversation thread
ua-olx messages-list 78910
ua-olx message-send 78910 --text "Still available?" --confirm

# Escape hatch: any endpoint not exposed as a typed command
ua-olx call GET regions
ua-olx call POST adverts/123456/commands --props '{"command":"activate"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `OLX_CLIENT_ID`/`OLX_CLIENT_SECRET`, bad `--props` JSON)
- `3` confirmation required (a write/status-change command run without `--confirm`)

> Endpoint paths and the `account-balance` / `statistics` shapes follow the
> documented OLX Partner API surface. Verify exact paths, payload fields, and
> required scopes against the current OLX Partner developer docs before
> production use.
