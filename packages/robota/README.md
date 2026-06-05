# ua-robota

CLI for the **Robota.ua public read API** — company lookup and vacancy
search/lookup. Output is JSON on stdout; errors are JSON on stderr with
non-zero exit codes, so it composes cleanly in agent pipelines.

> Scope: this covers the **public READ API** only (companies and vacancies).
> It is read-only — there are no write/`--confirm` commands. The **employer
> (write) API** requires an employer login (email + password → token) and is
> gated / out of scope here.
>
> ⚠️ **Verified status (2026-06): the API host (`api.robota.ua`) is behind a
> Cloudflare bot challenge and returns `HTTP 403 "Just a moment…"` to scripted
> clients**, even with a browser `User-Agent`. The CLI itself is correct (it
> implements the documented Swagger surface and reports the 403 as a clean
> `ApiError`), but the endpoints are not reachable from a plain script today.
> It will work from an allowlisted/partner context, a residential IP that
> passes the challenge, or once Robota.ua grants programmatic access. Treat this
> CLI as **ready but host-gated**.

## Auth

Public reads need **no** key. Optionally, if you have a bearer token, export it
and every request will send `Authorization: Bearer {token}`:

```bash
export ROBOTA_TOKEN=your-token-here   # optional
export ROBOTA_BASE_URL=https://api.robota.ua   # optional override
```

## Commands

| Command | Description |
|---|---|
| `companies` | List companies (`GET /companies`) |
| `company <id>` | Get a single company (`GET /company/{id}`) |
| `company-vacancies <id>` | List a company's vacancies (`GET /company/{id}/vacancies`) |
| `published-vacancies <notebookId>` | Published vacancies for a company notebook |
| `vacancy <id>` | Get a single vacancy (`GET /vacancy/{id}`) |
| `vacancy-search --props '<json>'` | Search vacancies (query params via `--props`) |
| `vacancy-count --props '<json>'` | Count vacancies matching filters |
| `call <method> <path> [--props '<json>']` | Call any endpoint directly (GET/POST/PUT/DELETE) |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# List companies
ua-robota companies

# Look up one company and its vacancies
ua-robota company 12345
ua-robota company-vacancies 12345

# Search vacancies (params routed to the query string)
ua-robota vacancy-search --props '{"keywords":"node","page":0,"count":20}'
ua-robota vacancy-count  --props '{"keywords":"node"}'

# Escape hatch: any endpoint by method + path
ua-robota call GET /vacancy/900100
```

For `call`, `--props` is routed to the **query string** for `GET`/`DELETE` and
to the JSON **body** for `POST`/`PUT`.

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props`, invalid `call` method)

> Endpoint names follow the public Robota.ua surface. The live Swagger
> reference is at <https://api.rabota.ua/swagger/docs/v1>. Verify exact query
> params against it before production use.
