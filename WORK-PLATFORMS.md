# Ukrainian job-search platforms — integration surface (verified)

Research pass: web-verified against **primary sources**, every finding independently
re-checked (adversarial verify). "Official channels only" — no scraping. Dated 2026-06.

## Verdict table

| Platform | Public API | RSS | Employer/ATS API | Buildable | Best legal surface |
|---|---|---|---|---|---|
| **Robota.ua** | ✅ yes (live Swagger, keyless GET) | ✅ yes | gated (email+pw → token) | **✅ yes** | Public read API **+** employer API |
| **OLX Робота** | gated (Partner API v2) | no | gated | **✅ yes** | OLX Partner API v2 — **already covered by `ua-olx`** |
| **Talent.UA** | ✅ documented (Apiary) | ? | ? | **✅ yes** | Official API (endpoints to confirm) |
| **Careerjet (UA)** | ✅ Publisher API (JSON/XML) | no | feed ingest | **✅ yes** | Publisher API, key + HTTP Basic |
| **Jooble** | ✅ REST + XML feed ingest | no | yes | **✅ done** | `ua-jooble` (could extend w/ ATS feed) |
| **DOU** | no | ✅ yes (category/city/search/company) | no | 🟡 partial | **RSS read** (no auth) |
| **Djinni** | no | ✅ yes (RSS 2.0) | gated (API key) | 🟡 partial | RSS read + gated employer key |
| **Layboard** | no | ✅ yes (small window) | no | 🟡 partial | RSS read |
| **Lobby X** | no | ✅ generic + open partner JSON | gated (hirefire) | 🟡 partial | Open partner JSON feeds (read) |
| **Work.ua** | no | no (dead) | gated (undocumented) | 🟡 partial | Employer API — **needs partner deal** |
| **GRC.ua** | unverified (hh.ru-scoped) | no | gated (HH API, free for UA) | 🟡 partial | Employer API via HH, employer login |
| **HappyMonday** | no (closed) | no | gated (PeopleForce) | 🟡 partial | Closed API — request via `km@happymonday.ua` |
| **Jobs.ua** | no | no | no | ❌ no | none (ToS forbids DB transfer) |
| **Trud.ua** | no | no | no | ❌ no | none |
| **Novarobota.ua** | no | no | no | ❌ no | none |
| Trud.com (ua.trud.com) | no public | no | cabinet only | ❌ no | manual cabinet only |
| EmployUkraine | no | no | on-request | ❌ no | ATS import on request |
| Jobitt · UA Talents · Make it in UA | no | no | no | ❌ no | none confirmed |

## Build tiers (only where an official surface is confirmed)

**Tier A — real programmatic API (highest value):**
1. **Robota.ua** — `api.rabota.ua/swagger/docs/v1` gives keyless read (companies, vacancy search/list); employer API (email+pw → token) for publish/sync. Strongest target.
2. **Talent.UA** — official API docs at `talentuaen.docs.apiary.io` (linked from talent.ua). Confirm endpoints/auth (key via `info@talent.ua`).
3. **Careerjet UA** — Publisher API `search.api.careerjet.net/v4/query` (JSON/XML), key + HTTP Basic, ~1000 req/hr.
4. **OLX Робота** — **already covered** by `ua-olx` (Partner API v2 supports job adverts via `category_id` + salary fields). Could add job-specific convenience commands.

**Tier B — read-only via official RSS / open feeds (legal, no credentials):**
5. **DOU** — `jobs.dou.ua/vacancies/feeds/` (+ `?category=&city=&search=&company`). Clean, no auth.
6. **Djinni** — `djinni.co/jobs/rss/` (RSS read); employer write needs a gated key.
7. **Layboard** — `layboard.com/rss` (small latest-items window).
8. **Lobby X** — open partner JSON at `thelobbyx.com/wp-json/{arsenal.talantiv.in.ua,rezerv-plus-miltech,diia.gov.ua/education}/get-vacancies`.

**Tier C — gated, needs YOUR employer account / partner access (build when you have it):**
9. **Work.ua** — employer API, undocumented; needs partner agreement or employer-account reverse-eng.
10. **GRC.ua** — HH-style employer API (free for Ukraine), employer login.
11. **HappyMonday** — closed API, access granted on request via `km@happymonday.ua`.

**Not buildable (no official surface):** Jobs.ua, Trud.ua, Novarobota.ua, Trud.com, EmployUkraine, Jobitt, UA Talents, Make it in Ukraine.

## Technical note for RSS-based CLIs
RSS feeds are XML, not JSON. `@ua-cli/core`'s `HttpClient` returns raw text for non-JSON
responses, so RSS CLIs need a small XML→JSON parse step (a tiny hand-rolled parser or a
single dependency like `fast-xml-parser`). This is the one new capability Tier B requires.

## Key sources
- Robota.ua: `https://api.rabota.ua/swagger/docs/v1` · PeopleForce/Odoo `hr_rabota_ua`
- DOU: `https://jobs.dou.ua/vacancies/feeds/` · forum 14073 (staff: "no API, use RSS")
- Djinni: `https://djinni.co/jobs/rss/` · PeopleForce/Odoo/HURMA (gated key, `magic@djinni.co`)
- Layboard: `https://layboard.com/rss`
- Lobby X: `https://thelobbyx.com/wp-json/`
- OLX: `https://developer.olx.ua/swagger/v2/partner_api.yaml`
- Talent.UA: `https://talentuaen.docs.apiary.io`
- Careerjet: `https://www.careerjet.com/partners/api`
- Work.ua / GRC.ua / HappyMonday: PeopleForce help center (gated, employer-account auth)
