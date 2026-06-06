# ua-sendpulse

CLI for the **SendPulse API** — email/SMS/marketing platform: account balance,
mailing address books, and transactional SMS. Output is JSON on stdout; errors
are JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

OAuth2 `client_credentials`. Provide your SendPulse API credentials and the CLI
mints + caches a Bearer token automatically:

```bash
export SENDPULSE_CLIENT_ID=your-client-id
export SENDPULSE_CLIENT_SECRET=your-client-secret
```

Find the **Client ID** and **Client Secret** in your SendPulse account under
**Settings → API**. The CLI POSTs them to
`https://api.sendpulse.com/oauth/access_token` with
`grant_type=client_credentials`, then sends `Authorization: Bearer <token>` on
every authenticated call. The token lives ~1 hour and is cached for the process
lifetime.

Override the base URL with `SENDPULSE_BASE_URL` if needed (defaults to
`https://api.sendpulse.com`).

## Commands

| Command | Description |
|---|---|
| `balance` | Account balance (`GET /balance`) |
| `addressbooks` | List mailing address books (`GET /addressbooks`) |
| `sms-send --phone <p...> --text <t> [--sender <s>] --confirm` | Send an SMS (spends credit; needs `--confirm`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Account balance
ua-sendpulse balance

# List address books
ua-sendpulse addressbooks

# Send an SMS to one or more recipients (chargeable — guarded)
ua-sendpulse sms-send --phone +380501112233 --phone +380671234567 --text "Hello" --sender Brand --confirm

# Escape hatch: any endpoint not exposed as a typed command.
# --props is the query for GET/DELETE, the JSON body otherwise.
ua-sendpulse call GET addressbooks
ua-sendpulse call POST sms/send --props '{"phones":["+380501112233"],"body":"Hi"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SENDPULSE_CLIENT_ID`/`SENDPULSE_CLIENT_SECRET`, bad `--props` JSON)
- `3` confirmation required (`sms-send` run without `--confirm`)

> Endpoint paths follow the documented SendPulse API surface. Verify exact
> paths, payload fields, and required scopes against the current SendPulse
> developer docs before production use.
