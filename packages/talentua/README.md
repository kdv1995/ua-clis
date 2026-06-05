# ua-talentua

CLI for the **Talent.UA** official API (vacancies, resumes). Output is JSON on
stdout; errors are JSON on stderr with non-zero exit codes, so it composes
cleanly in agent pipelines.

> ## ⚠️ Unverified surface — read before use
>
> Talent.UA's exact **base URL**, **auth scheme**, and **endpoint paths** were
> **not machine-readable** during research. They must be confirmed against the
> official documentation at **<https://talentuaen.docs.apiary.io>** (or by
> requesting access via **info@talent.ua**).
>
> Consequences:
> - The default base URL `https://api.talent.ua` is a **best guess** — override
>   it with `TALENTUA_BASE_URL` once the real host is confirmed.
> - The typed `vacancies` and `resumes` commands target **best-guess**
>   endpoints (`GET /vacancies`, `GET /resumes`) and may be wrong.
> - The generic **`call`** command is the **reliable surface** until the API is
>   verified — use it to hit whatever paths/methods the docs specify.
> - Auth defaults to `Authorization: Bearer <key>`. If the docs require the key
>   elsewhere (e.g. a query param), pass it via `--props` on `call` instead.

## Auth

Request an API key from Talent.UA (info@talent.ua) and export it. It is read
lazily, so `--help` works without it:

```bash
export TALENTUA_API_KEY=your-key-here
# Optional: override the (unverified) default base URL once confirmed
export TALENTUA_BASE_URL=https://api.talent.ua
```

## Commands

| Command | Description |
|---|---|
| `vacancies [--props '<json>']` | List vacancies — **best-guess** `GET /vacancies` |
| `resumes [--props '<json>']` | List resumes — **best-guess** `GET /resumes` |
| `call <method> <path> [--props '<json>']` | Call any endpoint (method: `GET`/`POST`/`PUT`/`DELETE`) |

For `call`, `GET`/`DELETE` send `--props` as the query string; `POST`/`PUT`
send it as a JSON body. Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Best-guess typed commands (verify the paths against the Apiary docs first)
ua-talentua vacancies --props '{"q":"developer","page":1}'
ua-talentua resumes --props '{"q":"qa"}'

# Reliable escape hatch: hit any documented path/method
ua-talentua call GET /vacancies --props '{"q":"developer"}'
ua-talentua call POST /resumes --props '{"title":"QA Engineer"}'

# If the docs put the key in a query param instead of a header, pass it inline
ua-talentua call GET /vacancies --props '{"api_key":"...","q":"dev"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `TALENTUA_API_KEY`, invalid `call` method, malformed `--props`)
