# ua-whitebit

CLI for **WhiteBIT** public market data — read-only JSON, no auth. WhiteBIT is
the largest Ukrainian crypto exchange. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

None. This CLI exposes **public market data only**, served under
`/api/v4/public/`. Private trading (account balances, orders) needs an API key
plus HMAC-SHA512 request signing and is **out of scope for v1**.

## Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `WHITEBIT_BASE_URL` | no | `https://whitebit.com` | Override the base URL (e.g. for staging) |

## Commands

| Command | Description |
|---|---|
| `markets` | List all tradable markets and their trading rules |
| `ticker [--market <m>]` | Tickers for all markets, or one with `--market` |
| `assets` | List all assets (currencies) on the exchange |
| `orderbook <market> [--props '<json>']` | Order book for a market (`limit`, `level`) |
| `trades <market> [--props '<json>']` | Recent trades for a market (`type`) |
| `call <path> [--props '<json>']` | GET any public endpoint directly |

Add `--raw` to any command for compact single-line JSON.

## Examples

```bash
# All tradable markets
ua-whitebit markets

# Tickers for every market
ua-whitebit ticker

# Just one market's ticker
ua-whitebit ticker --market BTC_USDT

# Order book (props forwarded as query params)
ua-whitebit orderbook BTC_USDT --props '{"limit":50,"level":0}'

# Recent buy-side trades
ua-whitebit trades BTC_USDT --props '{"type":"buy"}'

# Escape hatch: any public endpoint, props forwarded as query params
ua-whitebit call /api/v4/public/fee --props '{"market":"BTC_USDT"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. malformed `--props` JSON)

> This CLI covers **public market data only**. Private trading (API key +
> HMAC-SHA512 signing) is out of scope for v1.
