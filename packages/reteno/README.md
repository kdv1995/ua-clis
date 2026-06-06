# ua-reteno

CLI for the **Reteno mobile-marketing API** — contacts and events. Output is
JSON on stdout; errors are JSON on stderr with non-zero exit codes, so it
composes cleanly in agent pipelines.

> `contact-update` and `event` are **write operations** into the marketing
> platform, so both are gated behind `--confirm`.

## Auth

Get an API key from your Reteno account (Settings → Account → Keys) and export
it. It is sent **as-is** in the `Authorization` header on every request:

```bash
export RETENO_API_KEY=your-key-here
```

The base URL defaults to `https://api.reteno.com` and can be overridden with
`RETENO_BASE_URL`.

## Commands

| Command | Description |
|---|---|
| `contact-update --props '<json>' --confirm` | Create/update a contact (write; needs `--confirm`) |
| `event --props '<json>' --confirm` | Send an event (write; needs `--confirm`) |
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

Add `--raw` to any command for compact single-line JSON.

For `call`, `--props` becomes the query string for `GET`/`DELETE` and the JSON
body for other methods.

## Examples

```bash
# Create/update a contact (guarded)
ua-reteno contact-update --props '{"email":"a@b.com","firstName":"Ann"}' --confirm

# Send an event (guarded)
ua-reteno event --props '{"eventTypeKey":"purchase","externalEventId":"e-1"}' --confirm

# Escape hatch: any documented endpoint
ua-reteno call POST /api/v1/contact --props '{"email":"a@b.com"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `RETENO_API_KEY` or a required arg)
- `3` confirmation required (a write command run without `--confirm`)

> Endpoint paths follow the public Reteno API (`POST /api/v1/contact`,
> `POST /api/v3/event`). Verify exact request/response field names against the
> current Reteno API docs before production use.
