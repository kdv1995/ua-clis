# ua-serpstat

CLI for the **Serpstat** SEO API (JSON-RPC **v4**) — domain keyword research and
domain SEO metrics. Output is JSON on stdout; errors are JSON on stderr with
non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

Copy the API token from your Serpstat account (Profile → API & Settings) and
export it:

```bash
export SERPSTAT_TOKEN=your-token-here
```

The token is sent as the `token` query parameter on every JSON-RPC request to
`/v4`. Optionally override the base URL with `SERPSTAT_BASE_URL`.

## Commands

| Command | Description |
|---|---|
| `domain-keywords --domain <d> [--se <se>]` | Keywords a domain ranks for |
| `domains-info --domains <d...> [--se <se>]` | Summary SEO metrics for one or more domains |
| `method <rpcMethod> [--props '<json>']` | Call any JSON-RPC method directly |

`--se` selects the search-engine database and defaults to `g_ua` (Google
Ukraine). Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# Keywords example.com ranks for in Google Ukraine
ua-serpstat domain-keywords --domain example.com

# Compare summary metrics for several domains in Google US
ua-serpstat domains-info --domains example.com other.com --se g_us

# Escape hatch: any documented JSON-RPC method
ua-serpstat method SerpstatDomainProcedure.getDomainsInfo --props '{"domains":["example.com"],"se":"g_ua"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SERPSTAT_TOKEN`)

> Method names follow the Serpstat JSON-RPC v4 surface. Verify exact `params`
> against the current Serpstat API docs before production use.
