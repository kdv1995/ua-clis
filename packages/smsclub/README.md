# ua-smsclub

CLI for the **SMS Club API** — send SMS, check delivery status, read the account
balance, and list approved sender names. Output is JSON on stdout; errors are
JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

Generate an API token in your **SMS Club cabinet** and export it. It is sent as
the `Authorization: Bearer <token>` header on every request:

```bash
export SMSCLUB_TOKEN=your-token-here
```

The base URL defaults to `https://im.smsclub.mobi` and can be overridden with
`SMSCLUB_BASE_URL`.

## Commands

| Command | Description |
|---|---|
| `send --phone <p...> --text <t> --from <s> --confirm` | Send an SMS batch (spends money; needs `--confirm`) |
| `status --id <id...>` | Delivery status for one or more message ids |
| `balance` | Account balance |
| `originators` | List approved sender names |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`--phone` and `--id` accept multiple values (repeat the flag or pass several
space-separated values). `--from` (the `src_addr`) **must be a sender name
approved for your account** — list the approved ones with `originators`. For
`call`, `--props` becomes the query string for `GET`/`DELETE` and the JSON body
for other methods.

## Examples

```bash
# Send one SMS (guarded — spends account funds)
ua-smsclub send --phone 380501112233 --text "Your code: 1234" --from BRAND --confirm

# Send to several recipients at once
ua-smsclub send --phone 380501112233 --phone 380504445566 --text "Hello" --from BRAND --confirm

# Check delivery status for the returned message ids
ua-smsclub status --id 100500 --id 100501

# Account balance and approved sender names
ua-smsclub balance
ua-smsclub originators

# Escape hatch: any documented endpoint
ua-smsclub call POST /v1/sms/balance
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SMSCLUB_TOKEN` or a required arg)
- `3` confirmation required (`send` run without `--confirm`)

> Endpoint paths follow the SMS Club HTTP API (`/v1/sms/*`). Verify exact
> request/response field names against the current SMS Club API docs before
> production use.
