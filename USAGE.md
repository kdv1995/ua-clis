# Посібник з використання ua-clis

Як взаємодіяти з кожним CLI, які потрібні ключі та де їх взяти.

## Загальний принцип (однаковий для всіх 49 CLI)

1. **Ключі задаються через змінні середовища** (env). У кожному пакеті є файл
   `packages/<cli>/.env.example` зі списком потрібних змінних. Скопіюй у `.env`
   або просто `export` у терміналі:
   ```bash
   export NOVA_POSHTA_API_KEY=твій-ключ
   ```
2. **Запуск** (після `pnpm install && pnpm -r build`):
   ```bash
   node packages/<cli>/dist/main.js <команда> [опції]
   # або зроби бінарник глобальним:
   cd packages/novaposhta && npm link    # → команда ua-np доступна в PATH
   ```
3. **Спільні правила для всіх:**
   - вивід — **JSON у stdout**, помилки — **JSON у stderr**;
   - `--raw` — компактний однорядковий JSON (зручно для пайпів);
   - **коди виходу:** `0` ок · `1` помилка API · `2` немає ключа/невірний аргумент · `3` потрібне `--confirm`;
   - команди, що **витрачають гроші / змінюють стан** (надсилання SMS, рефанд, створення накладної, зміна статусу), вимагають прапорця **`--confirm`**;
   - у кожного CLI є generic-команда **`call`** — виклик будь-якого ендпоінта напряму (escape hatch).
   - `--help` працює **без ключів** — можна дивитися команди до налаштування.

> **Чи є `.env.example`?** Так — у **всіх 49** пакетах (`packages/<cli>/.env.example`).
> Публічні CLI (без ключів) мають файл-заглушку з поясненням.

---

## Логістика

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Nova Poshta** `ua-novaposhta`/`ua-np` | `NOVA_POSHTA_API_KEY` — кабінет НП → Налаштування → Безпека → API (безкоштовно) | `ua-np track 59000000000000` |
| **Ukrposhta** `ua-ukrposhta`/`ua-up` | `UKRPOSHTA_BEARER` + `UKRPOSHTA_TOKEN` — **контрактний**: після договору Укрпошта видає production+sandbox токени (ecom) | `ua-up doc` |
| **Delivery-Auto** `ua-delivery` | `DELIVERY_PUBLIC_KEY` + `DELIVERY_SECRET_KEY` — кабінет delivery-auto.com → API (підпис HMAC-SHA256) | `ua-delivery tracking <№>` |
| **SAT** `ua-sat` | `SAT_API_KEY` — реєстрація на sat.ua/clients/api, ключ на email (devportal@sat.ua) | `ua-sat tracking <№>` |

## Платежі

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **monobank acquiring** `ua-monobank`/`ua-mono` | `MONOBANK_TOKEN` — кабінет мерчанта (Plata by mono) | `ua-mono invoice-create --amount 1000` |
| **monobank Personal** `ua-mono-personal` | `MONOBANK_PERSONAL_TOKEN` — https://api.monobank.ua/ → «Отримати токен» (особистий, безкоштовно) | `ua-mono-personal client-info` |
| **LiqPay** `ua-liqpay` | `LIQPAY_PUBLIC_KEY` + `LIQPAY_PRIVATE_KEY` — кабінет LiqPay → API | `ua-liqpay status --order-id ORDER-1` |
| **WayForPay** `ua-wayforpay`/`ua-wfp` | `WAYFORPAY_MERCHANT_ACCOUNT` + `WAYFORPAY_SECRET_KEY` (+`WAYFORPAY_DOMAIN`) — кабінет мерчанта | `ua-wfp status <orderRef>` |
| **Portmone** `ua-portmone` | `PORTMONE_PAYEE_ID` + `PORTMONE_LOGIN` + `PORTMONE_PASSWORD` — договір з Portmone | `ua-portmone status --order <№>` |

## Маркетплейси та класифайди

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Prom.ua** `ua-prom` | `PROM_API_TOKEN` — кабінет компанії my.prom.ua → Налаштування → API/токени | `ua-prom orders-list --limit 20` |
| **Rozetka** `ua-rozetka`/`ua-rz` | `ROZETKA_USERNAME`+`ROZETKA_PASSWORD` (або `ROZETKA_TOKEN`) — акаунт продавця | `ua-rz items-search --name iphone` |
| **OLX** `ua-olx` | `OLX_CLIENT_ID`+`OLX_CLIENT_SECRET` (або `OLX_ACCESS_TOKEN`) — OLX Partner (після апруву) developer.olx.ua | `ua-olx me` |

## Авто та нерухомість

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **AUTO.RIA** `ua-autoria`/`ua-ria` | `AUTORIA_API_KEY` (+`AUTORIA_USER_ID`) — реєстрація на developers.ria.com | `ua-ria info 36756951` |
| **DIM.RIA** `ua-dimria`/`ua-dom` | `DIMRIA_API_KEY` (або той самий `AUTORIA_API_KEY`) — developers.ria.com | `ua-dom info 13825265` |

## Тендери · дані · комплаєнс

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Prozorro** `ua-prozorro` | **без ключа** — публічний API | `ua-prozorro tenders --offset ""` |
| **YouControl** `ua-youcontrol`/`ua-yc` | `YOUCONTROL_API_KEY` (+`YOUCONTROL_BASE_URL`) — комерційний договір YouControl/YouScore | `ua-yc company <ЄДРПОУ>` |
| **Opendatabot** `ua-opendatabot`/`ua-odb` | `OPENDATABOT_API_KEY` — заявка до sales на opendatabot.ua | `ua-odb company <ЄДРПОУ>` |
| **Clarity Project** `ua-clarity` | `CLARITY_API_KEY` — ключ за запитом на clarity-project.info | `ua-clarity company <ЄДРПОУ>` |

## Робота (вакансії)

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Jooble** `ua-jooble` | `JOOBLE_API_KEY` — реєстрація на jooble.org/api/about | `ua-jooble search --keywords "node"` |
| **DOU** `ua-dou` | **без ключа** (публічний RSS) | `ua-dou vacancies --category Python` |
| **Djinni** `ua-djinni` | **без ключа** (публічний RSS) | `ua-djinni vacancies --keyword Python` |
| **Layboard** `ua-layboard` | **без ключа** (публічний RSS) | `ua-layboard vacancies --limit 10` |
| **Lobby X** `ua-lobbyx` | **без ключа** (відкриті JSON-фіди) | `ua-lobbyx vacancies --source arsenal` |
| **Robota.ua** `ua-robota`/`ua-rua` | публічне читання **без ключа** (хост за Cloudflare → можливий 403); `ROBOTA_TOKEN` опц. для employer | `ua-rua companies` |
| **Careerjet** `ua-careerjet` | `CAREERJET_API_KEY` — Publisher account на careerjet.com/partners/api | `ua-careerjet search --keywords dev` |
| **Talent.UA** `ua-talentua` | `TALENTUA_API_KEY` (+`TALENTUA_BASE_URL`) — info@talent.ua / talentuaen.docs.apiary.io | `ua-talentua call GET /vacancies` |

## Дані · фінанси · держава (БЕЗ ключів — перевірено наживо)

| CLI (bin) | Що | Приклад |
|---|---|---|
| **NBU** `ua-nbu` | курс гривні НБУ | `ua-nbu rates --code USD` |
| **PrivatBank** `ua-privat` | курси ПриватБанку (+архів) | `ua-privat rates` |
| **data.gov.ua** `ua-opendata` | ~80k держдатасетів (CKAN) | `ua-opendata search --query бюджет` |
| **Є-data** `ua-spending` | держвитрати/контракти | `ua-spending contracts --props '{"page":1}'` |
| **НАЗК** `ua-nazk` | декларації чиновників | `ua-nazk search --query "Прізвище"` |
| **Zakaz.ua** `ua-zakaz` | ціни на продукти | `ua-zakaz stores` |
| **WhiteBIT** `ua-whitebit` | ринкові дані крипти | `ua-whitebit ticker --market BTC_UAH` |

## Бізнес-SaaS (self-serve ключ/акаунт)

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Checkbox** (ПРРО) `ua-checkbox`/`ua-cb` | `CHECKBOX_LOGIN`+`CHECKBOX_PASSWORD`+`CHECKBOX_LICENSE_KEY` — реєстрація на checkbox.ua, ліцензія ПРРО | `ua-cb me` |
| **TurboSMS** `ua-turbosms` | `TURBOSMS_TOKEN` — кабінет turbosms.ua → API | `ua-turbosms balance` |
| **SMS Club** `ua-smsclub` | `SMSCLUB_TOKEN` — кабінет smsclub.mobi → API | `ua-smsclub balance` |
| **SMSC.ua** `ua-smsc` | `SMSC_LOGIN`+`SMSC_PASSWORD` — акаунт smsc.ua | `ua-smsc balance` |
| **SendPulse** `ua-sendpulse` | `SENDPULSE_CLIENT_ID`+`SENDPULSE_CLIENT_SECRET` — sendpulse.com → Settings → API | `ua-sendpulse balance` |
| **Serpstat** `ua-serpstat` | `SERPSTAT_TOKEN` — акаунт serpstat.com → API token | `ua-serpstat domain-keywords --domain x.com` |
| **Reteno** `ua-reteno` | `RETENO_API_KEY` — reteno.com → Settings → API keys | `ua-reteno call GET /api/v1/...` |
| **KeyCRM** `ua-keycrm` | `KEYCRM_API_TOKEN` — keycrm.app → Settings → API | `ua-keycrm orders` |
| **SalesDrive** `ua-salesdrive`/`ua-sd` | `SALESDRIVE_BASE_URL` (твій домен) + `SALESDRIVE_FORM_KEY` — інтеграція форми | `ua-sd orders` |
| **RemOnline** `ua-remonline` | `REMONLINE_API_KEY` — remonline.app → Settings → API | `ua-remonline orders` |
| **UniTalk** `ua-unitalk` | `UNITALK_API_KEY` — кабінет unitalk.cloud → API | `ua-unitalk tts --props '{"text":"привіт"}'` |
| **Ringostat** `ua-ringostat` | `RINGOSTAT_API_KEY` — проєкт Ringostat → інтеграції/API | `ua-ringostat calls --props '{}'` |
| **monobank Personal** `ua-mono-personal` | див. «Платежі» | `ua-mono-personal currency` |
| **ДПС (податкова)** `ua-dps` | `DPS_TOKEN` — Електронний кабінет cabinet.tax.gov.ua → «Відкрита частина» → токени (1000/день) | `ua-dps vat --props '{...}'` |
| **Hotline.ua** `ua-hotline` | `HOTLINE_TOKEN` — кабінет мерчанта Hotline → auth_token | `ua-hotline bids` |
| **Tabletki.ua** `ua-tabletki` | `TABLETKI_LOGIN`+`TABLETKI_PASSWORD` — підключена аптека (tabletki.ua/connect) | `ua-tabletki orders` |

## E-commerce

| CLI (bin) | Ключ — де взяти | Приклад |
|---|---|---|
| **Horoshop** `ua-horoshop` | `HOROSHOP_DOMAIN`+`HOROSHOP_LOGIN`+`HOROSHOP_PASSWORD` — твій магазин Horoshop, API в адмінці | `ua-horoshop login` |

---

## Generic `call` — як викликати будь-що

Якщо потрібного методу немає серед типізованих команд, у кожного CLI є `call`:

```bash
# REST-стиль (метод + шлях + JSON-параметри):
ua-prom call GET /products/list --props '{"limit":5}'
ua-olx  call POST /adverts --props '{...}'

# Nova Poshta (модель + метод):
ua-np call Common getCargoTypes

# Serpstat (JSON-RPC метод):
ua-serpstat method SerpstatDomainProcedure.getDomainKeywords --props '{"domain":"x.com"}'
```

## Повний список команд кожного CLI

```bash
node packages/<cli>/dist/main.js --help          # усі команди CLI
node packages/<cli>/dist/main.js <команда> --help # опції конкретної команди
```

Детальні таблиці команд + приклади є в `packages/<cli>/README.md`.
Які платформи мають офіційне API, а які ні — у `DISCOVERY.md` та `WORK-PLATFORMS.md`.
