# More Ukrainian services worth building CLIs for (verified)

Web-researched across 8 categories, every finding checked against **primary sources**.
"Official channels only." Grouped by how hard it is to get access.

## ⭐ Tier 0 — build now, ZERO credentials (no auth)

These are the cleanest wins — public APIs, no key, live-verifiable (like `ua-dou`).

| Service | Category | Surface | Agent use-case |
|---|---|---|---|
| **NBU** (bank.gov.ua) | finance | `/NBUStatService/v1/statdirectory/exchange?json` | Official UAH exchange rates by date/currency, banking stats |
| **PrivatBank** rates | finance | `api.privatbank.ua/p24api/pubinfo`, `/exchange_rates` | Cash/cashless + NBU rates, 4-year archive |
| **data.gov.ua** | open data | CKAN `/api/3/action/*` | Discover/download ~80k government datasets |
| **spending.gov.ua** (Є-data) | gov | `api.spending.gov.ua/api/v2/*` | Gov transactions & contracts by EDRPOU/CPV/date |
| **NAZK** declarations | gov | `public-api.nazk.gov.ua/v2/*` | Officials' asset declarations (KYC, anti-corruption) |
| **Zakaz.ua** | commerce | `stores-api.zakaz.ua/stores/` | Live grocery catalogs/prices/slots (Auchan, METRO, Novus…) |
| **WhiteBIT** (public) | crypto | `whitebit.com/api/v4/public/*` | Live UAH/crypto market data (Ukraine's biggest exchange) |

> NBU / data.gov.ua / spending return 403 to bot user-agents on their HTML pages, but the JSON
> API endpoints respond — the CLIs must send a normal `User-Agent` (our `HttpClient` supports this).

## Tier 1 — self-serve key or free account (high value)

| Service | Category | Auth | Notes |
|---|---|---|---|
| **monobank Personal API** | finance | personal token (X-Token) | Own balances + 31-day statements + webhooks. Free. |
| **Checkbox** (ПРРО) | fiscal | cashier JWT | Best-documented fiscal API; OpenAPI JSON; open shift/sell receipt/Z-report |
| **Vchasno.Kasa / Vchasno.EDO** | fiscal/EDI | API token | Fiscalize receipts; push/sign/track e-documents |
| **TurboSMS · AlphaSMS · SMS-fly · SMS Club · SMSC.ua** | SMS | token/key | Send SMS/Viber, delivery status. All UA-origin, documented |
| **eSputnik/Yespo · SendPulse** | marketing | Basic / OAuth2 | Omnichannel (email/SMS/push/Viber/chatbots). UA-origin. SendPulse ships OpenAPI + MCP |
| **Kyivstar Open API** | telephony | portal key + sandbox | Transactional SMS/Viber, OTP verify, IMSI/IMEI checks, scoring |
| **UniTalk · Ringostat** | telephony | API key | Click-to-call, autodial, call logs, AI-call webhooks |
| **Serpstat** | SEO | token (JSON-RPC v4) | Keyword/competitor/backlink/rank/audit. UA-origin (Odesa) |
| **Reteno** | marketing | Basic / OAuth2 | Mobile retention: contacts + custom events |
| **KeyCRM · SalesDrive · NetHunt · KeepinCRM · RemOnline** | CRM | Bearer/key | Orders/leads/products/webhooks. All UA-origin CRMs |
| **Delivery (delivery-auto) · SAT** | logistics | key + HMAC / key | TTN create, cost calc, tracking, branches. Self-serve |
| **DPS tax registers** | gov | cabinet token (1000/day) | VAT-payer / single-tax / non-profit status by EDRPOU |
| **Tabletki.ua** | pharmacy | HTTP Basic (per pharmacy) | Order/reservation sync for a connected pharmacy |
| **Hotline.ua bids** | commerce | auth_token | Read/set price-comparison auction bids for a merchant |

## Tier 2 — real API, but contract / subscription / partner-gated

- **Logistics:** Meest, Justin (contract → token; full OpenAPI), Rozetka Delivery, Dobra Dostavka, SkladUSA (fulfillment)
- **Crypto / data:** WhiteBIT private trading (key+HMAC), Minfin/finance.ua (paid key), Coinsbit (non-UA HQ), Whitepay (crypto acquiring)
- **Payments (acquiring PSPs):** Fondy, Tranzzo, Platon, iPay.ua, EasyPay, Interkassa, MaxiPay — public docs, need merchant account
- **Banking:** PrivatBank Autoclient/merchant, Raiffeisen corporate Open API (OAuth2, sandbox)
- **Telephony/EDI:** Binotel, Phonet, EDIN (EDI), M.E.Doc, SOTA
- **E-signature:** Cipher-CaaS (programmatic КЕП signing — the key enabler for DPS/EDI flows; paid)
- **Mobility:** Uklon Delivery (manager-issued JWT; full OpenAPI), INFOBUS/Proizd buses
- **Health:** eHealth (ЕСОЗ) — open-source, OAuth2, MIS onboarding required

## Not buildable (no official surface / dead)

- **Open Banking (PSD2):** monobank / PUMB / Bank Pivdenny AISP/PISP — require NBU TPP license
- **Diia / Diia.Signature** — contract + eligibility review, no public docs
- **EDR/ЄДР** — only bulk XML on data.gov.ua (no free live query API); **court registry (ЄДРСР)** — bulk only, anti-bot
- **Liki24, Apteka911 (gated), UZ railway, Tickets.ua** — no public/self-serve API
- **lifecell / Vodafone** — no public dev API; **Kuna.io** — exchange shut down 2025-03; **Autolux / In Time** — defunct
- **Claspo, Plerdy** — only client-side/Zapier surface, no server data API

## Recommended first batch (no credentials, immediate value)
`ua-nbu`, `ua-privat-rates`, `ua-opendata` (data.gov.ua), `ua-spending`, `ua-nazk`, `ua-zakaz`, `ua-whitebit` — all build-and-run today with zero keys, mirroring the existing template (and `ua-whitebit`/`ua-zakaz`/`ua-nbu` are pure JSON; same `HttpClient`).
