# ua-smsc

CLI for the **SMSC.ua** messaging gateway. SMSC is a multi-channel family that
supports **SMS, Viber, Telegram, and voice** messages. This CLI covers sending a
message, checking delivery status, and querying account balance. Output is JSON
on stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

## Auth

SMSC uses **login + password** authentication, sent as `login` and `psw` query
params on **every** request. Every request also sets `fmt=3` to force JSON
responses.

```bash
export SMSC_LOGIN=your-login
export SMSC_PASSWORD=your-password
```

The base URL defaults to `https://smsc.ua` and can be overridden:

```bash
export SMSC_BASE_URL=https://smsc.ua   # optional
```

## Commands

| Command | Description |
|---|---|
| `send --phone <p> --text <t> --confirm` | Send a message (GET `/sys/send.php`). Requires `--confirm` (spends money) |
| `status --id <id> --phone <p>` | Delivery status (GET `/sys/status.php`) |
| `balance` | Account balance (GET `/sys/balance.php`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

`--phone` on `send` accepts one or more recipients separated by commas or
semicolons (forwarded as the SMSC `phones` param).

## Examples

```bash
# Send an SMS (chargeable — requires --confirm)
ua-smsc send --phone 380501112233 --text "Hello" --confirm

# Send to several recipients
ua-smsc send --phone "380501112233,380671234567" --text "Hello" --confirm

# Delivery status of a sent message
ua-smsc status --id 42 --phone 380501112233

# Account balance
ua-smsc balance

# Escape hatch: any endpoint, any method
ua-smsc call GET /sys/balance.php
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SMSC_LOGIN`/`SMSC_PASSWORD` or a missing flag)
- `3` confirmation required (`send` without `--confirm`)

> Endpoint paths follow the published SMSC.ua HTTP API. Verify the exact
> parameter set for advanced send options (channel selection, sender id,
> scheduling, etc.) against <https://smsc.ua/api/http/> before production use.
