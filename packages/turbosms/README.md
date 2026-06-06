# ua-turbosms

CLI for the **TurboSMS API** — send SMS (with Viber fallback), check delivery
status, and read the account balance. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

> Sending messages **spends your TurboSMS balance**, so `send` is guarded behind
> `--confirm`.

## Auth

Generate an API token in the TurboSMS cabinet (Кабінет → API) and export it. It
is sent as the `Authorization: Bearer` header on every request:

```bash
export TURBOSMS_TOKEN=your-token-here
# optional: a default approved sender name used when --sender is omitted
export TURBOSMS_SENDER=MyShop
```

## Commands

| Command | Description |
|---|---|
| `send --phone <p...> --text <t> [--sender <s>] --confirm` | Send an SMS to one or more phones (spends balance; needs `--confirm`) |
| `status --id <id...>` | Get delivery status for one or more message ids |
| `balance` | Read the account balance |
| `call <METHOD> <path> [--props '<json>']` | Call any TurboSMS endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`--phone` and `--id` are repeatable (pass the flag once per value). The sender
comes from `--sender` or the `TURBOSMS_SENDER` env var. For `call`, `--props`
becomes the query string for `GET`/`DELETE` and the JSON body for other methods.

## Examples

```bash
# Send one SMS (guarded — spends balance)
ua-turbosms send --phone 380501112233 --text "Your code is 1234" --sender MyShop --confirm

# Broadcast the same text to several recipients
ua-turbosms send -p 380501112233 -p 380671234567 -t "Sale today!" -s MyShop --confirm

# Check delivery status for sent messages
ua-turbosms status --id 0a1b2c3d --id 4e5f6a7b

# Account balance
ua-turbosms balance

# Escape hatch: any documented endpoint
ua-turbosms call GET /user/balance
ua-turbosms call POST /message/sendmulti --props '{"messages":[]}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `TURBOSMS_TOKEN` or a required arg)
- `3` confirmation required (`send` run without `--confirm`)

> Base URL and endpoint paths follow the public TurboSMS REST API
> (`https://api.turbosms.ua`). Verify exact request/response field names —
> especially the `message/send` body and the sender requirements — against the
> current TurboSMS API docs (https://turbosms.ua/api.html) before production use.
