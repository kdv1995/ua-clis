import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

// ── Reads ───────────────────────────────────────────────────────────────────

@Command({ name: 'email-senders', description: 'List verified email senders (GET /senders).' })
export class EmailSendersCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.emailSenders(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'email-templates', description: 'List email templates (GET /templates).' })
export class EmailTemplatesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.emailTemplates(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'email-campaigns', description: 'List email campaigns (GET /campaigns).' })
export class EmailCampaignsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.emailCampaigns(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'email-campaign',
  description: 'Get one email campaign (GET /campaigns/{id}).',
  arguments: '<id>',
})
export class EmailCampaignCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [id] = params;
    if (!id) throw new ConfigError('<id> (campaign id) is required.');
    this.out.print(await this.api.emailCampaign(id), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'email-blacklist', description: 'List blacklisted email addresses (GET /blacklist).' })
export class EmailBlacklistCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.emailBlacklist(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'addressbook-emails',
  description: 'List contacts in a mailing list (GET /addressbooks/{id}/emails).',
  arguments: '<bookId>',
})
export class AddressBookEmailsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [bookId] = params;
    if (!bookId) throw new ConfigError('<bookId> (mailing list id) is required.');
    this.out.print(await this.api.addressBookEmails(bookId), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

// ── Writes (gated by --confirm) ──────────────────────────────────────────────

interface AddressBookCreateOptions extends RawOption {
  name?: string;
  confirm?: boolean;
}

@Command({
  name: 'addressbook-create',
  description: 'Create a mailing list (POST /addressbooks). Requires --confirm.',
})
export class AddressBookCreateCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: AddressBookCreateOptions): Promise<void> {
    if (!o.name) throw new ConfigError('--name <bookName> is required.');
    if (!o.confirm) {
      throw new CliError(
        `addressbook-create will create the mailing list "${o.name}". Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.createAddressBook(o.name), { raw: o.raw });
  }
  @Option({ flags: '-n, --name <bookName>', description: 'Name of the mailing list' })
  parseName(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm creating the mailing list' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface AddressBookAddEmailsOptions extends RawOption {
  book?: string;
  email?: string[];
  confirm?: boolean;
}

@Command({
  name: 'addressbook-add-emails',
  description:
    'Add contacts to a mailing list (POST /addressbooks/{id}/emails). Requires --confirm.',
})
export class AddressBookAddEmailsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: AddressBookAddEmailsOptions): Promise<void> {
    if (!o.book) throw new ConfigError('--book <id> (mailing list id) is required.');
    const emails = o.email ?? [];
    if (emails.length === 0) throw new ConfigError('At least one --email <address> is required.');
    if (!o.confirm) {
      throw new CliError(
        `addressbook-add-emails will add ${emails.length} contact(s) to list ${o.book}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const payload = emails.map((email) => ({ email }));
    this.out.print(await this.api.addAddressBookEmails(o.book, payload), { raw: o.raw });
  }
  @Option({ flags: '-b, --book <id>', description: 'Mailing list id' })
  parseBook(v: string): string {
    return v;
  }
  @Option({ flags: '-e, --email <address...>', description: 'Contact email (repeatable)' })
  parseEmail(v: string, prev: string[] = []): string[] {
    return [...prev, v];
  }
  @Option({ flags: '--confirm', description: 'Confirm adding the contacts' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface EmailCampaignCreateOptions extends RawOption {
  senderName?: string;
  senderEmail?: string;
  subject?: string;
  body?: string;
  list?: string;
  name?: string;
  confirm?: boolean;
}

@Command({
  name: 'email-campaign-create',
  description:
    'Create + send a bulk email campaign (POST /campaigns). Spends credit — requires --confirm.',
})
export class EmailCampaignCreateCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: EmailCampaignCreateOptions): Promise<void> {
    if (!o.senderName || !o.senderEmail || !o.subject) {
      throw new ConfigError('--sender-name, --sender-email and --subject are all required.');
    }
    if (!o.confirm) {
      throw new CliError(
        'email-campaign-create sends a real campaign and spends credit. Re-run with --confirm to proceed.',
        3,
      );
    }
    this.out.print(
      await this.api.createEmailCampaign({
        senderName: o.senderName,
        senderEmail: o.senderEmail,
        subject: o.subject,
        body: o.body,
        listId: o.list,
        name: o.name,
      }),
      { raw: o.raw },
    );
  }
  @Option({ flags: '--sender-name <name>', description: 'Sender display name' })
  parseSenderName(v: string): string {
    return v;
  }
  @Option({ flags: '--sender-email <email>', description: 'Verified sender email' })
  parseSenderEmail(v: string): string {
    return v;
  }
  @Option({ flags: '--subject <text>', description: 'Email subject' })
  parseSubject(v: string): string {
    return v;
  }
  @Option({ flags: '--body <html>', description: 'HTML body (base64-encoded automatically)' })
  parseBody(v: string): string {
    return v;
  }
  @Option({ flags: '--list <id>', description: 'Target mailing list id' })
  parseList(v: string): string {
    return v;
  }
  @Option({ flags: '--name <name>', description: 'Internal campaign name (optional)' })
  parseName(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm sending the campaign (spends credit)' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface BlacklistAddOptions extends RawOption {
  email?: string[];
  comment?: string;
  confirm?: boolean;
}

@Command({
  name: 'email-blacklist-add',
  description: 'Add email addresses to the blacklist (POST /blacklist). Requires --confirm.',
})
export class EmailBlacklistAddCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: BlacklistAddOptions): Promise<void> {
    const emails = o.email ?? [];
    if (emails.length === 0) throw new ConfigError('At least one --email <address> is required.');
    if (!o.confirm) {
      throw new CliError(
        `email-blacklist-add will blacklist ${emails.length} address(es). Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.addToBlacklist(emails, o.comment), { raw: o.raw });
  }
  @Option({ flags: '-e, --email <address...>', description: 'Email to blacklist (repeatable)' })
  parseEmail(v: string, prev: string[] = []): string[] {
    return [...prev, v];
  }
  @Option({ flags: '-c, --comment <text>', description: 'Reason / comment (optional)' })
  parseComment(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm blacklisting the addresses' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
