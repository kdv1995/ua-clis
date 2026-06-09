# ua-admtools

CLI for the **adm.tools** (Hosting Ukraine) API — account balance, domain zones
and availability, and DNS management. Output is JSON on stdout; errors are JSON
on stderr with non-zero exit codes, so it composes cleanly in agent pipelines.

## Auth

A static Bearer token. Create one in your adm.tools account under **User → API**:

```bash
export ADMTOOLS_TOKEN=your-api-token
```

The CLI sends `Authorization: Bearer <token>` on every request. Keep it secret —
it is read only from the environment and never written to disk.

Override the base URL with `ADMTOOLS_BASE_URL` if needed (defaults to
`https://adm.tools/action`).

The token is valid for **6 months from its last use**, and optional CIDR-based
IP restrictions can be set in the panel. Requests are rate-limited to **3,600/hour**
and **28,800/day**; each response carries `x-ratelimit-hour[-remaining]` and
`x-ratelimit-day[-remaining]` headers.

## How it works

Every action is a `POST` to `https://adm.tools/action/{action}/` with an
`application/x-www-form-urlencoded` body. adm.tools wraps every payload in
`{ result, response, messages }` and returns HTTP 200 even on logical failure,
so the CLI inspects `result` and exits non-zero (surfacing `messages`) when an
action did not succeed — it never reports a misleading success.

## Commands

Add `--raw` to any command for compact single-line JSON. Anything that **mutates**
(DNS writes, adding a domain) is gated behind `--confirm`.

| Command | Description |
|---|---|
| `balance` | Account balance (`billing/balance_get`) |
| `services --type <t>` | List services/hosts of a type (`get_services`) |
| `plans --type <t>` | List tariff plans for a type (`get_plans`) |
| `zones` | Domain zones + pricing (`domain/zones`) |
| `domain-check <domain>` | Domain availability (`domain/check`) |
| `domain-prices` | Registration/transfer/renewal prices (`domain/prices`) |
| `get-id --type <t> --name <v>` | Resolve an object id by value (`get_id`) |
| `domains` | Domains on the account DNS (`dns/list`) |
| `dns-records <domainId>` | DNS records for a domain (`dns/records_list`) |
| `dns-nameservers <domainId>` | Name servers for a domain (`dns/nameservers_list`) |
| `dns-add <domainId> --type --record --data [--priority] --confirm` | Add a DNS record (`dns/record_add`) |
| `dns-delete <subdomainId> --confirm` | Delete a DNS record (`dns/record_delete`) |
| `domain-add-ns <domain> --confirm` | Add a domain to the NS servers (`dns/add_foreign_domain`) |
| `hosting-accounts` | List hosting accounts (`hosting/account/list`) |
| `mail-list` | List mail services (`mail/list`) |
| `call <action> [--data '<json>'] [--query '<json>']` | Call any other action directly |

`--type` values for `services`/`plans` (verified): `domain`, `vps`, `dedicated`,
`mysql`, `postgresql`, `redis`, `manticore`, `rabbitmq`, `storage`.

DNS record types for `dns-add`: `A, AAAA, ALIAS, CAA, CNAME, MX, NS, TXT`. Use
`@` as the record name to target the apex domain.

## Examples

```bash
# Account balance
ua-admtools balance

# List managed domains, then its DNS records
ua-admtools domains
ua-admtools dns-records 2012020

# Add a TXT record (mutating — guarded)
ua-admtools dns-add 2012020 --type TXT --record @ --data "v=spf1 -all" --confirm

# Delete a record by its id (from dns-records)
ua-admtools dns-delete 28083506 --confirm

# Escape hatch: any action documented at https://epp.ua
# --data is the form body, --query the URL query string.
ua-admtools call domain/zones
ua-admtools call domain/check --data '{"domain":"example.com.ua"}'
```

## Exit codes

- `0` success (`result: true`)
- `1` API error — transport failure, or an action that returned `result: false`
  (details in stderr JSON: `status`, `body.messages`)
- `2` configuration error (e.g. missing `ADMTOOLS_TOKEN`, bad `--data`/`--query` JSON)
- `3` confirmation required (a write command run without `--confirm`)

> Typed commands cover the common account/domain/DNS/mail reads and writes. The
> full catalogue — **~672 actions across 22 modules** (hosting, mail, VPS,
> dedicated, managed databases, cloud, storage, DDoS protection, …) — is
> documented in [API-METHODS.md](./API-METHODS.md) and reachable via `call`.
> `domain-check` exits non-zero for a taken domain — the reason is in
> `body.messages`.
