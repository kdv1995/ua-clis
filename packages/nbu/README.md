# @ua-cli/nbu

CLI over the **National Bank of Ukraine (NBU)** open statistics API — the
official, authoritative source for UAH exchange rates. Read-only, **no API key**
and **no authentication** required.

Data comes from `https://bank.gov.ua/NBUStatService/`. Requests send a realistic
browser `User-Agent`; bank.gov.ua returns `403` to obvious bot agents.

## Install / build

```bash
pnpm install
pnpm --filter @ua-cli/nbu build
```

Binary: `ua-nbu` (`dist/main.js`).

## Commands

Every command supports `-r, --raw` for compact single-line JSON.

### `rates` — official UAH exchange rates

```bash
# All current rates
ua-nbu rates

# A single currency (ISO code)
ua-nbu rates --code usd

# A historical rate for a given day (YYYYMMDD)
ua-nbu rates --code usd --date 20240101
```

| Flag              | Description                                            |
| ----------------- | ------------------------------------------------------ |
| `--code <ccy>`    | ISO currency code, e.g. `usd`. Omit for all currencies |
| `--date <YYYYMMDD>` | Historical date. Omit for the current rate           |

### `call` — generic escape hatch

GET any NBU statistics path, forwarding `--props` as query parameters. Useful
for endpoints not exposed as a typed command (e.g. the `exchangenew` format).

```bash
ua-nbu call '/NBUStatService/v1/statdirectory/exchangenew?json'
ua-nbu call '/NBUStatService/v1/statdirectory/exchange?json' --props '{"valcode":"eur","date":"20240101"}'
```

The endpoint paths already contain `?json`; extra query params are appended with
`&`.

## Configuration

| Variable       | Required | Default                 | Description                  |
| -------------- | -------- | ----------------------- | ---------------------------- |
| `NBU_BASE_URL` | No       | `https://bank.gov.ua`   | Override the open-data host. |

See [.env.example](./.env.example).

## Tests

```bash
pnpm --filter @ua-cli/nbu test
```

Tests are mock-only — they assert request shapes against a stubbed HTTP client
and never hit the network.
