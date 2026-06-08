# ua-sendpulse

CLI for the **SendPulse API**, covering every product: bulk email, transactional
SMTP, SMS, Viber, web push, chatbots (all messengers), CRM, online courses,
Automation 360, email verifier, and pop-ups. Output is JSON on stdout; errors
are JSON on stderr with non-zero exit codes, so it composes cleanly in agent
pipelines.

## Auth

OAuth2 `client_credentials`. Provide your SendPulse API credentials and the CLI
mints + caches a Bearer token automatically:

```bash
export SENDPULSE_CLIENT_ID=your-client-id
export SENDPULSE_CLIENT_SECRET=your-client-secret
```

Find the **Client ID** and **Client Secret** in your SendPulse account under
**Settings → API**. The CLI POSTs them to
`https://api.sendpulse.com/oauth/access_token` with
`grant_type=client_credentials`, then sends `Authorization: Bearer <token>` on
every authenticated call. The same token authorizes every product. The token
lives ~1 hour and is cached for the process lifetime.

Override the base URL with `SENDPULSE_BASE_URL` if needed (defaults to
`https://api.sendpulse.com`).

## Commands

Add `--raw` to any command for compact single-line JSON. Reads expose only
`--raw`; for advanced filtering/pagination use the generic `call` command.
Anything that **sends, charges, or mutates** is gated behind `--confirm`.

### Account & Email (bulk-email)

| Command | Description |
|---|---|
| `balance [currency]`… `balance --raw` | Account balance (`GET /balance`) |
| `addressbooks` | List mailing lists (`GET /addressbooks`) |
| `addressbook-emails <bookId>` | Contacts in a mailing list |
| `addressbook-create --name <n> --confirm` | Create a mailing list |
| `addressbook-add-emails --book <id> --email <e...> --confirm` | Add contacts |
| `email-senders` / `email-templates` | List senders / templates |
| `email-campaigns` / `email-campaign <id>` | List / get campaigns |
| `email-campaign-create --sender-name --sender-email --subject [--body --list --name] --confirm` | Create + send a campaign (spends credit) |
| `email-blacklist` / `email-blacklist-add --email <e...> [--comment] --confirm` | Blacklist read / add |

### SMTP (transactional email)

| Command | Description |
|---|---|
| `smtp-emails` / `smtp-bounces` / `smtp-unsubscribes` / `smtp-senders` / `smtp-ips` | Reads |
| `smtp-send --subject --from-email [--from-name] --to <e...> [--html --text] --confirm` | Send an email (spends credit) |

### SMS

| Command | Description |
|---|---|
| `sms-send --phone <p...> --text <t> [--sender] --confirm` | Send an SMS (spends credit) |
| `sms-campaigns` / `sms-campaign <id>` / `sms-senders` / `sms-blacklist` | Reads |

### Viber & Web Push

| Command | Description |
|---|---|
| `viber-campaigns` / `viber-campaign <id>` / `viber-senders` | Viber reads |
| `push-websites` / `push-campaigns` / `push-campaign <id>` | Web push reads |

### CRM (`/crm/v1`)

| Command | Description |
|---|---|
| `crm-pipelines` / `crm-users` | Reads |
| `crm-deals [--filter <json>]` / `crm-deal <id>` | List / get deals |
| `crm-deal-create --pipeline --step [--name --price --responsible] --confirm` | Create a deal |
| `crm-contacts [--filter]` / `crm-contact <id>` | List / get contacts |
| `crm-contact-create --responsible [--first-name --last-name] --confirm` | Create a contact |
| `crm-tasks [--filter]` / `crm-products [--filter]` | Lists |

### Courses (`/edu/public/v1`)

| Command | Description |
|---|---|
| `edu-schools` / `edu-courses` / `edu-tags` | Reads |
| `edu-course-tariffs <courseId>` / `edu-groups <courseId>` | Per-course reads |
| `edu-students <courseId> [--filter]` | Students on a course |

### Chatbots

`--channel` is one of: `telegram`/`tg`, `whatsapp`/`wa`, `instagram`/`ig`,
`messenger`/`fb`, `viber`, `tiktok`/`tt`, `livechat`.

| Command | Description |
|---|---|
| `chatbot-account` / `chatbot-bots` / `chatbot-dialogs` | Cross-channel reads |
| `chatbot-flows --channel <c>` | List flows for a channel |
| `chatbot-send --channel --contact [--text \| --message <json>] --confirm` | Send a message (spends credit) |
| `chatbot-flow-run --channel --contact --flow --confirm` | Run a flow for a contact |

### Automation 360, Verifier, Pop-ups

| Command | Description |
|---|---|
| `a360-flows` / `a360-flow <id>` | Automation 360 flows |
| `verifier-lists` / `verifier-email --email <e> --confirm` | Email verification (verify spends credit) |
| `popups-projects` | List pop-up projects |

### Escape hatch

| Command | Description |
|---|---|
| `call <METHOD> <path> [--props '<json>']` | Call any endpoint directly |

## Examples

```bash
# Account balance
ua-sendpulse balance

# List CRM deals with paging via --filter
ua-sendpulse crm-deals --filter '{"limit":20,"offset":0}'

# Send an SMS to one or more recipients (chargeable — guarded)
ua-sendpulse sms-send --phone +380501112233 --text "Hello" --sender Brand --confirm

# Send a chatbot message on Telegram (chargeable — guarded)
ua-sendpulse chatbot-send --channel tg --contact 650f... --text "Hi there" --confirm

# Escape hatch: any endpoint not exposed as a typed command.
# --props is the query for GET/DELETE, the JSON body otherwise.
ua-sendpulse call GET telegram/contacts/get --props '{"id":"650f..."}'
ua-sendpulse call POST sms/send --props '{"phones":["+380501112233"],"body":"Hi"}'
```

## Exit codes

- `0` success
- `1` API error (details in stderr JSON: `status`, `body`)
- `2` configuration error (e.g. missing `SENDPULSE_CLIENT_ID`/`SENDPULSE_CLIENT_SECRET`, bad `--props`/`--filter` JSON)
- `3` confirmation required (a write/send command run without `--confirm`)

> Paths, prefixes (`crm/v1`, `edu/public/v1`, `chatbots`/`{channel}`,
> `v2/pop-ups`) and write-body fields are taken from SendPulse's published
> OpenAPI specs (`https://api.sendpulse.com/.well-known/openapi/index.yaml`).
> Verify required scopes and current payloads before production use.
