# ua-prozorro

CLI for the **Prozorro / OpenProcurement public API 2.5** — read-only access to
tenders, contracts, procurement plans, framework agreements, and frameworks.
Output is JSON on stdout; errors are JSON on stderr with non-zero exit codes, so
it composes cleanly in agent pipelines.

## Auth

None. The Prozorro public read API requires no credentials. Writes (creating or
amending tenders, bids, contracts, etc.) require accredited broker
authentication and are **out of scope** for this CLI.

## Configuration

The base URL defaults to `https://public-api.prozorro.gov.ua/api/2.5`. Override
it (e.g. for a sandbox) with an environment variable:

```bash
export PROZORRO_BASE_URL=https://public-api.prozorro.gov.ua/api/2.5
```

## Commands

| Command | Description |
|---|---|
| `tenders [--offset <cursor>] [--limit <n>]` | List a page of tenders |
| `tender <id>` | Fetch one tender |
| `contracts [--offset <cursor>]` | List a page of contracts |
| `contract <id>` | Fetch one contract |
| `plans [--offset <cursor>]` | List a page of procurement plans |
| `plan <id>` | Fetch one procurement plan |
| `agreement <id>` | Fetch one framework agreement |
| `framework <id>` | Fetch one framework |
| `call <METHOD> <path> [--props '<json>']` | Call any read endpoint directly |

List commands print the full page envelope (including `next_page.offset`); pass
that cursor back via `--offset` to walk the feed. Detail commands print the
`data` object. Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# First page of tenders, then walk to the next page
ua-prozorro tenders --limit 10
ua-prozorro tenders --offset <next_page.offset>

# Fetch a single tender / contract / plan by id
ua-prozorro tender 0a1b2c3d4e5f...
ua-prozorro contract 9f8e7d6c...
ua-prozorro plan 1234abcd...

# Framework agreement / framework by id
ua-prozorro agreement <id>
ua-prozorro framework <id>

# Escape hatch: any read endpoint with arbitrary query params
ua-prozorro call GET /tenders --props '{"offset":"...","limit":"10"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. a missing required argument)
- `3` confirmation required (not used: this CLI is read-only)

> The base URL and endpoint paths follow the long-stable OpenProcurement 2.5
> surface. Verify exact paths and the `next_page` cursor shape against the
> current Prozorro developer documentation before production use.
