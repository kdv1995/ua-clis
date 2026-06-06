# ua-ringostat

CLI for the **Ringostat API** — Ukrainian call-tracking / telephony. Export the
call log and initiate callbacks (connect-two-numbers). Output is JSON on stdout;
errors are JSON on stderr with non-zero exit codes, so it composes cleanly in
agent pipelines.

## Auth

Ringostat authenticates each request by a **per-project auth key** carried in
the request body as `auth_key` (not an `Authorization` header). Export it:

```bash
export RINGOSTAT_API_KEY=your-project-auth-key
```

The base URL defaults to `https://api.ringostat.net` and can be overridden with
`RINGOSTAT_BASE_URL`.

## Commands

| Command | Description |
|---|---|
| `calls [--props '<json>']` | Export the call log (`calls/list`); pass filters like `date_from`/`date_to` via `--props` |
| `callback --props '<json>' --confirm` | Initiate a callback / connect two numbers (places a real call; needs `--confirm`) |
| `call <method> <path> [--props '<json>']` | Call any endpoint/method directly (`GET\|POST\|PUT\|PATCH\|DELETE`) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Export the call log for January 2026
ua-ringostat calls --props '{"date_from":"2026-01-01","date_to":"2026-01-31"}'

# Initiate a callback between two numbers (chargeable; needs --confirm)
ua-ringostat callback --props '{"from":"380501112233","to":"380441234567"}' --confirm

# Escape hatch: any untyped method/endpoint
ua-ringostat call POST /calls/list --props '{"date_from":"2026-01-01"}'
```

For `call`, `GET`/`DELETE` send `--props` as the query string; `POST`/`PUT`/
`PATCH` send it as the JSON body. The `auth_key` is always injected.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `RINGOSTAT_API_KEY`, bad `--props`)
- `3` confirmation required (a call-initiating command run without `--confirm`)

> The exact callback endpoint path can vary by Ringostat project/version — this
> CLI uses `/callback`; verify against the current
> [Ringostat API docs](https://help.ringostat.com) before production use. The
> generic `call` command covers any untyped method.
