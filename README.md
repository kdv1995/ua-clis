# ua-clis — Terminal CLIs for Ukrainian company APIs

[![CI](https://github.com/kdv1995/ua-clis/actions/workflows/ci.yml/badge.svg)](https://github.com/kdv1995/ua-clis/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![CLIs](https://img.shields.io/badge/CLIs-50-informational)
![Tests](https://img.shields.io/badge/tests-1171%20passing-brightgreen)

> Nova Poshta, Ukrposhta, monobank, PrivatBank, LiqPay, Prozorro, Checkbox (ПРРО), OLX, Prom,
> Rozetka, NBU, data.gov.ua and 38 more — one consistent, scriptable, agent-friendly interface.

A pnpm monorepo of **50 standalone CLIs** wrapping the official APIs of Ukrainian
platforms (logistics, payments, marketplaces, classifieds, auto/realty, tenders,
open data, government, finance, jobs, SMS/telephony, CRM, fiscal, pharmacy), built
specifically to be driven by **AI agents from a terminal** instead of via MCP.

Each CLI is a NestJS + [`nest-commander`](https://nest-commander.jaymcdoniel.dev/)
application that shares one core library, so they all behave identically:

- **JSON on stdout** for results, **JSON on stderr** for errors — composes in shell pipelines.
- **Stable exit codes**: `0` ok · `1` API error · `2` config error (missing env) · `3` confirmation required.
- **Lazy auth**: credentials are read only when a command runs, so `--help` works with no env set.
- **`--confirm` money-guards**: any command that moves money or changes order/listing/shipment state
  refuses unless `--confirm` is passed (exits `3`).
- **A generic `call` escape hatch** on every CLI to reach any documented endpoint not yet typed.
- Add `--raw` to any command for compact single-line JSON.

## The CLIs

| Package | Bin(s) | Category | Env vars | Cmds |
|---|---|---|---|---|
| `@ua-cli/novaposhta` | `ua-novaposhta`, `ua-np` | Logistics | `NOVA_POSHTA_API_KEY` | 10 |
| `@ua-cli/ukrposhta` | `ua-ukrposhta`, `ua-up` | Logistics | `UKRPOSHTA_BEARER`, `UKRPOSHTA_TOKEN` | 11 |
| `@ua-cli/monobank` | `ua-monobank`, `ua-mono` | Payments | `MONOBANK_TOKEN` | 11 |
| `@ua-cli/liqpay` | `ua-liqpay` | Payments | `LIQPAY_PUBLIC_KEY`, `LIQPAY_PRIVATE_KEY` | 6 |
| `@ua-cli/wayforpay` | `ua-wayforpay`, `ua-wfp` | Payments | `WAYFORPAY_MERCHANT_ACCOUNT`, `WAYFORPAY_SECRET_KEY`, `WAYFORPAY_DOMAIN` | 7 |
| `@ua-cli/portmone` | `ua-portmone` | Payments | `PORTMONE_PAYEE_ID`, `PORTMONE_LOGIN`, `PORTMONE_PASSWORD` | 5 |
| `@ua-cli/prom` | `ua-prom` | Marketplace | `PROM_API_TOKEN` | 15 |
| `@ua-cli/rozetka` | `ua-rozetka`, `ua-rz` | Marketplace | `ROZETKA_TOKEN` *or* `ROZETKA_USERNAME`+`ROZETKA_PASSWORD` | 8 |
| `@ua-cli/olx` | `ua-olx` | Classifieds | `OLX_ACCESS_TOKEN` *or* `OLX_CLIENT_ID`+`OLX_CLIENT_SECRET` | 16 |
| `@ua-cli/autoria` | `ua-autoria`, `ua-ria` | Auto | `AUTORIA_API_KEY`, `AUTORIA_USER_ID` | 11 |
| `@ua-cli/dimria` | `ua-dimria`, `ua-dom` | Real estate | `DIMRIA_API_KEY` | 7 |
| `@ua-cli/prozorro` | `ua-prozorro` | Tenders | *(none — public read)* | 10 |
| `@ua-cli/youcontrol` | `ua-youcontrol`, `ua-yc` | Compliance | `YOUCONTROL_API_KEY`, `YOUCONTROL_BASE_URL` | 4 |
| `@ua-cli/opendatabot` | `ua-opendatabot`, `ua-odb` | Registries | `OPENDATABOT_API_KEY` | 11 |
| `@ua-cli/clarity` | `ua-clarity` | Tender analytics | `CLARITY_API_KEY` | 4 |
| `@ua-cli/horoshop` | `ua-horoshop` | E-commerce | `HOROSHOP_DOMAIN`, `HOROSHOP_LOGIN`, `HOROSHOP_PASSWORD` | 8 |

### Job-search platforms

Verified against primary sources (see [`WORK-PLATFORMS.md`](WORK-PLATFORMS.md)). Most UA job
boards have **no** public API; these are the ones with a confirmed official surface.

| Package | Bin(s) | Surface | Env vars | Live-verified |
|---|---|---|---|---|
| `@ua-cli/jooble` | `ua-jooble` | REST API | `JOOBLE_API_KEY` | needs key |
| `@ua-cli/dou` | `ua-dou` | Public RSS | *(none)* | ✅ real data |
| `@ua-cli/djinni` | `ua-djinni` | Public RSS | *(none)* | ✅ real data |
| `@ua-cli/layboard` | `ua-layboard` | Public RSS | *(none)* | ✅ real data |
| `@ua-cli/lobbyx` | `ua-lobbyx` | Open partner JSON | *(none)* | ✅ real data |
| `@ua-cli/robota` | `ua-robota`, `ua-rua` | Public read API | `ROBOTA_TOKEN` *(opt)* | ⚠️ host Cloudflare-gated (403) |
| `@ua-cli/careerjet` | `ua-careerjet` | Publisher API | `CAREERJET_API_KEY` | needs key |
| `@ua-cli/talentua` | `ua-talentua` | Official API | `TALENTUA_API_KEY` | endpoints to confirm |

> Gated platforms that need **your** employer account / partner deal (Work.ua, GRC.ua,
> HappyMonday) are documented in `WORK-PLATFORMS.md` but not built. OLX «Робота» is covered
> by `ua-olx` (Partner API v2 supports job adverts).

### Data · finance · government (no credentials — live-verified)

Discovered via the research in [`DISCOVERY.md`](DISCOVERY.md). All public, no auth, each verified against the real API.

| Package | Bin(s) | What | Live-verified |
|---|---|---|---|
| `@ua-cli/nbu` | `ua-nbu` | National Bank UAH exchange rates | ✅ real data |
| `@ua-cli/privatbank` | `ua-privat` | PrivatBank currency rates (cash/cashless, archive) | ✅ real data |
| `@ua-cli/opendata` | `ua-opendata` | data.gov.ua CKAN (~80k datasets) | ✅ real data |
| `@ua-cli/spending` | `ua-spending` | Є-data public funds (contracts/transactions) | ✅ real data |
| `@ua-cli/nazk` | `ua-nazk` | officials' asset declarations (KYC) | ✅ real data |
| `@ua-cli/zakaz` | `ua-zakaz` | grocery catalogs/prices (Auchan/METRO/Novus) | ✅ real data |
| `@ua-cli/whitebit` | `ua-whitebit` | public crypto market data (largest UA exchange) | ✅ real data |

### Business SaaS (self-serve key/account)

| Package | Bin(s) | Category | Env vars |
|---|---|---|---|
| `@ua-cli/admtools` | `ua-admtools` | hosting/domains/DNS | `ADMTOOLS_TOKEN` |
| `@ua-cli/monobank-personal` | `ua-mono-personal` | personal banking | `MONOBANK_PERSONAL_TOKEN` |
| `@ua-cli/checkbox` | `ua-checkbox`, `ua-cb` | fiscal (ПРРО) | `CHECKBOX_LOGIN`/`PASSWORD`, `CHECKBOX_LICENSE_KEY` |
| `@ua-cli/turbosms` | `ua-turbosms`, `ua-sms` | SMS/Viber | `TURBOSMS_TOKEN` |
| `@ua-cli/smsclub` | `ua-smsclub` | SMS/Viber | `SMSCLUB_TOKEN` |
| `@ua-cli/smsc` | `ua-smsc` | SMS multichannel | `SMSC_LOGIN`, `SMSC_PASSWORD` |
| `@ua-cli/sendpulse` | `ua-sendpulse` | email/SMS/chatbots | `SENDPULSE_CLIENT_ID`/`SECRET` |
| `@ua-cli/serpstat` | `ua-serpstat` | SEO (JSON-RPC) | `SERPSTAT_TOKEN` |
| `@ua-cli/reteno` | `ua-reteno` | mobile marketing | `RETENO_API_KEY` |
| `@ua-cli/keycrm` | `ua-keycrm` | e-commerce CRM | `KEYCRM_API_TOKEN` |
| `@ua-cli/salesdrive` | `ua-salesdrive`, `ua-sd` | e-commerce CRM | `SALESDRIVE_BASE_URL`, `SALESDRIVE_FORM_KEY` |
| `@ua-cli/remonline` | `ua-remonline` | repair/retail CRM | `REMONLINE_API_KEY` |
| `@ua-cli/unitalk` | `ua-unitalk` | IP-telephony | `UNITALK_API_KEY` |
| `@ua-cli/ringostat` | `ua-ringostat` | call tracking | `RINGOSTAT_API_KEY` |
| `@ua-cli/delivery` | `ua-delivery` | courier (HMAC) | `DELIVERY_PUBLIC_KEY`/`SECRET_KEY` |
| `@ua-cli/sat` | `ua-sat` | courier | `SAT_API_KEY` |
| `@ua-cli/dps` | `ua-dps` | tax registers (VAT check) | `DPS_TOKEN` |
| `@ua-cli/hotline` | `ua-hotline` | price-comparison bids | `HOTLINE_TOKEN` |
| `@ua-cli/tabletki` | `ua-tabletki` | pharmacy orders | `TABLETKI_LOGIN`/`PASSWORD` |

Each package has its own `README.md` (command table + examples) and `.env.example`.

## Layout

```
packages/
  core/          @ua-cli/core — shared HttpClient, OutputService, config, errors, runCli bootstrap
  novaposhta/    reference CLI (canonical pattern)
  <platform>/    one package per platform, each: src/<svc>.service.ts + src/commands/*.command.ts
```

`@ua-cli/core` provides: `HttpClient` (fetch-based; query building, timeouts, retry-with-backoff
on 429/5xx, normalized `ApiError`), `OutputService` (JSON stdout/stderr), `requireEnv`/`getEnv`/
`firstEnv`/`parseJson`, the error taxonomy (`CliError`/`ConfigError`/`ApiError`), `CoreModule`,
and `runCli` (bootstraps nest-commander with `--help`/`--version`/error handling).

## Install

Each CLI is its own npm package — install only what you need:

```bash
npm i -g @ua-cli/nbu @ua-cli/novaposhta @ua-cli/monobank
ua-nbu rates --raw
export NOVA_POSHTA_API_KEY=...; ua-np track 59000000000000
```

Or run without installing: `npx -p @ua-cli/nbu ua-nbu rates`.

## Quick start (from source)

```bash
git clone https://github.com/kdv1995/ua-clis && cd ua-clis
pnpm install && pnpm -r build

# no credentials needed:
node packages/nbu/dist/main.js --help
node packages/prozorro/dist/main.js --help
```

Every CLI prints `--help`, returns JSON, and uses the same exit codes — so an AI agent
(Codex, Claude Code, etc.) can drive all 50 platforms with one mental model.

## Develop

```bash
pnpm install        # link the workspace
pnpm -r build       # tsc all packages (core first)
pnpm -r test        # jest all packages (1171 tests, mock-only — no network)
```

Run a single CLI in dev:

```bash
node packages/novaposhta/dist/main.js --help
export NOVA_POSHTA_API_KEY=...   # then:
node packages/novaposhta/dist/main.js track 59000000000000
```

Or link the bins globally:

```bash
cd packages/novaposhta && npm link    # exposes `ua-novaposhta` / `ua-np` on PATH
```

## Conventions for adding a CLI

Copy `packages/novaposhta` as the template. Keep the contract: provide a configured
`HttpClient` in `app.module.ts`, read credentials lazily inside **`async`** service methods
(so missing-env throws become rejected promises), one `@Option` per flag, `--raw` everywhere,
`--confirm` on every money/state-changing command, and a generic `call` command. Tests are
mock-only (mock `HttpClient`; unit-test commands by direct instantiation).

## Status & caveats

All 51 packages (50 CLIs + core) build clean and pass tests (mock-only, run in CI on Node 20 and 22). Endpoint paths and request/response
shapes follow each platform's documented surface; several (Ukrposhta, YouControl, Clarity,
Portmone) are contract- or Swagger-gated — verify exact paths/auth against the live developer
portal before production. The `call` command exists precisely to reach methods not yet typed.

## Contributing & license

Contributions welcome — see [`CONTRIBUTING.md`](CONTRIBUTING.md). Security issues: [`SECURITY.md`](SECURITY.md).
Released under the [MIT License](LICENSE).
