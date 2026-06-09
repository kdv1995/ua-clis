# adm.tools API — method reference

The adm.tools (Hosting Ukraine) API exposes **~672 actions across 22 modules**.
This CLI ships typed commands for the common account/domain/DNS/mail reads and
writes; **every** action is reachable through the generic `call` command:

```bash
ua-admtools call <action> --data '<json>'    # form body
ua-admtools call <action> --query '<json>'   # URL query
```

- **Transport:** `POST https://adm.tools/action/<action>/`, body
  `application/x-www-form-urlencoded`, header `Authorization: Bearer <token>`.
- **Envelope:** most actions return `{ result, response, messages }` (HTTP 200
  even on logical failure — `result:false` is the failure flag). A few return
  raw data (e.g. `domain/prices`). The CLI handles both.
- **Routing signal** (useful when exploring): `result:true` = ok · HTTP 422
  `Відсутнє значення параметра _POST[x]` = action exists, param `x` missing ·
  HTTP 400 `Не найден обработчик` = no such action.
- **Live docs / sandbox:** the panel at `https://adm.tools/user/api/` →
  *Документація* lists every method with parameters and a cURL example.

## Module index (real action counts)

| Module | # | What |
|---|---:|---|
| `billing` | 31 | balance, invoices, cart, auto-renew, requisites |
| `dns` | 40 | DNS records, nameservers, child NS, tags, ICANN, parking |
| `domain` | 30 | registration, transfer, booking/auction, DNSSEC, sale, tracking |
| `hosting` | 222 | accounts, sites, FTP, cron, MySQL, logs, firewall, CMS/WordPress, monitoring |
| `mail` | 58 | mailboxes, aliases, redirects, rules, limits, logs, webhooks |
| `vps` | 27 | install, ISO/CD-ROM, reboot, settings, extra IP |
| `dedicated` | 19 | KVM, rescue, reset, extra IP |
| `cloud` | 8 | cloud instance settings, security, stats |
| `storage` | 35 | storage, FTP, domains, torrent, users |
| `protection` | 21 | DDoS protection, filters (black/white/country/header), cache |
| `mysql` | 38 | managed MySQL: instances, databases, users, dumps, replication |
| `postgresql` | 17 | managed PostgreSQL: instances, databases, users, extensions |
| `redis` | 13 | managed Redis: instances, users, memory |
| `clickhouse` | 23 | managed ClickHouse: instances, databases, users, ports |
| `manticore` | 21 | managed Manticore Search: tables, dictionaries, distributed |
| `opensearch` | 9 | managed OpenSearch: instances, users |
| `rabbitmq` | 14 | managed RabbitMQ: instances, users, permissions, plugins |
| `extra` | 39 | Memcache, Opcache, Redis, Sphinx add-ons |
| `gov` | 3 | Ukrainian state-registry company lookups |
| `service` / `get_services` / `get_plans` | 4 | cross-service host & tariff listings |

> Counts are the real callable endpoints (leaf methods), not just tree nodes.

## Covered by typed commands

| Command | Action |
|---|---|
| `balance` | `billing/balance_get` |
| `services --type` | `get_services` (types: domain, vps, dedicated, mysql, postgresql, redis, manticore, rabbitmq, storage) |
| `plans --type` | `get_plans` |
| `zones` | `domain/zones` |
| `domain-check` | `domain/check` |
| `domain-prices` | `domain/prices` |
| `get-id` | `get_id` |
| `domains` | `dns/list` |
| `dns-records` | `dns/records_list` |
| `dns-nameservers` | `dns/nameservers_list` |
| `dns-add` | `dns/record_add` |
| `dns-delete` | `dns/record_delete` |
| `domain-add-ns` | `dns/add_foreign_domain` |
| `hosting-accounts` | `hosting/account/list` |
| `mail-list` | `mail/list` |

Everything below is reachable via `call`.

## Account / Billing

```
billing/balance_get          billing/balance_history      billing/balance_invoice
billing/get_invoices         billing/invoice_cancel       billing/invoice_pay_from_balance
billing/get_rtu              billing/rtu_info             billing/anonym_payment
billing/autorenew/set        billing/autorenew/unblock    billing/autorenew/pop
billing/autorenew/list/hosting   billing/autorenew/list/domain
billing/autorenew/list/vps       billing/autorenew/list/dedicated
billing/print/invoice        billing/print/email_invoice  billing/print/requisites
billing/print/rtu            billing/print/swift
billing/servicecart/cart/get        billing/servicecart/cart/pay     billing/servicecart/cart/pop
billing/servicecart/cart/prolong    billing/servicecart/get_services
billing/servicecart/cart/add_hosting   billing/servicecart/cart/add_domain
billing/servicecart/cart/add_vps       billing/servicecart/cart/add_dedicated
billing/servicecart/cart/add_protection
get_services                 get_plans
```

## Domain (registration & management)

```
domain/zones                 domain/check                 domain/prices
domain/register              domain/registration/process  domain/return
domain/transfer/confirm
domain/dnssec/list           domain/dnssec/add            domain/dnssec/delete
domain/booking/list          domain/booking/book          domain/booking/remove
domain/booking/auction/list  domain/booking/auction/domains
domain/booking/auction/bet
domain/expired/check         domain/expired/load          domain/expired/add   domain/expired/export
domain/favourite/load        domain/favourite/save        domain/favourite/delete
domain/sale/load             domain/sale/edit             domain/sale/delete
domain/tracking/get          domain/tracking/track        domain/tracking/remove   domain/tracking/export
```

## DNS

```
dns/list                     dns/records_list             dns/records_default      dns/records_import
dns/record_add               dns/record_edit              dns/record_delete
dns/srv_add                  dns/config_export
dns/nameservers_list         dns/change_nameservers
dns/add_foreign_domain       dns/delete_domain            dns/remove_hold
dns/set_mail_redirect        dns/set_web_redirect
dns/child_ns/list            dns/child_ns/edit            dns/child_ns/delete
dns/tag/list                 dns/tag/bind                 dns/tag/edit             dns/tag/delete
dns/parking_page/edit        dns/parking_page/toggle
dns/searchhistory/list       dns/searchhistory/delete     dns/searchhistory/delete_all
dns/massupdate/update_domains
dns/order/list               dns/order/bill               dns/order/remove_domain
dns/contacts/request/cancel  dns/contacts/request/email_code_resend  dns/contacts/request/email_code_verify
dns/icann/confirm_email      dns/icann/confirm_phone      dns/icann/confirm_phone_send
```

## Mail

```
mail/list                    mail/create/save             mail/drop                mail/settings
mail/box/list                mail/box/create/save         mail/box/edit/save       mail/box/delete
mail/box/clean               mail/box/otp_reset
mail/box/alias/list          mail/box/alias/create        mail/box/alias/delete
mail/box/redirect/save       mail/box/redirect/disable    mail/box/autoresponder/save
mail/rules/list              mail/rules/add               mail/rules/message       mail/rules/delete/rule   mail/rules/delete/all
mail/assign/save             mail/separate/save           mail/sieve/copy
mail/limits/account          mail/limits/mail             mail/limits/unlock
mail/ip/order/save           mail/ip/unlock/save          mail/ip/delete
mail/plan/service/plan       mail/plan/service/sendmail   mail/plan/account/sendmail
mail/import/send_imap        mail/import_token            mail/export/list         mail/export/send
mail/backup/restore          mail/restore/save            mail/reject_download
mail/log/domain/auth         mail/log/domain/rejected
mail/log/account/php         mail/log/account/php_stat    mail/log/account/host/php   mail/log/account/unsent
mail/stat/domain             mail/chart                   mail/incoming            mail/status/load
mail/set_our_mx              mail/webhook ...
```

## Hosting, VPS, Dedicated, Databases, Cloud, Storage, Protection

These large modules (hosting alone has 222 actions) are not listed exhaustively
here. Browse them in the panel sandbox (*Документація* tab) for exact paths and
parameters, then call them, e.g.:

```bash
ua-admtools call hosting/account/list
ua-admtools call hosting/crontab/list --data '{"account_id":123}'
ua-admtools call vps/reboot --data '{"service_id":123}'
ua-admtools call mysql/database/create --data '{...}'
```
