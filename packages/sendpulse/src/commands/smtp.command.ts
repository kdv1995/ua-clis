import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface RawOption {
  raw?: boolean;
}

@Command({ name: 'smtp-emails', description: 'List sent transactional emails (GET /smtp/emails).' })
export class SmtpEmailsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.smtpEmails(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'smtp-bounces', description: 'List bounces over the last 24h (GET /smtp/bounces/day).' })
export class SmtpBouncesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.smtpBounces(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'smtp-unsubscribes',
  description: 'List unsubscribed recipients (GET /smtp/unsubscribe).',
})
export class SmtpUnsubscribesCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.smtpUnsubscribes(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'smtp-senders', description: 'List allowed SMTP sender addresses (GET /smtp/senders).' })
export class SmtpSendersCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.smtpSenders(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'smtp-ips', description: 'List sender IP addresses (GET /smtp/ips).' })
export class SmtpIpsCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.smtpIps(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface SmtpSendOptions extends RawOption {
  subject?: string;
  fromEmail?: string;
  fromName?: string;
  to?: string[];
  html?: string;
  text?: string;
  confirm?: boolean;
}

@Command({
  name: 'smtp-send',
  description: 'Send a transactional email (POST /smtp/emails). Spends credit — requires --confirm.',
})
export class SmtpSendCommand extends CommandRunner {
  constructor(private readonly api: SendpulseService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: SmtpSendOptions): Promise<void> {
    if (!o.subject || !o.fromEmail) {
      throw new ConfigError('--subject and --from-email are required.');
    }
    const to = o.to ?? [];
    if (to.length === 0) throw new ConfigError('At least one --to <email> is required.');
    if (!o.html && !o.text) throw new ConfigError('Provide --html and/or --text for the body.');
    if (!o.confirm) {
      throw new CliError(
        `smtp-send delivers a real email to ${to.length} recipient(s) and spends credit. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(
      await this.api.smtpSend({
        subject: o.subject,
        from: { name: o.fromName, email: o.fromEmail },
        to: to.map((email) => ({ email })),
        html: o.html,
        text: o.text,
      }),
      { raw: o.raw },
    );
  }
  @Option({ flags: '--subject <text>', description: 'Email subject' })
  parseSubject(v: string): string {
    return v;
  }
  @Option({ flags: '--from-email <email>', description: 'Verified sender email' })
  parseFromEmail(v: string): string {
    return v;
  }
  @Option({ flags: '--from-name <name>', description: 'Sender display name (optional)' })
  parseFromName(v: string): string {
    return v;
  }
  @Option({ flags: '--to <email...>', description: 'Recipient email (repeatable)' })
  parseTo(v: string, prev: string[] = []): string[] {
    return [...prev, v];
  }
  @Option({ flags: '--html <html>', description: 'HTML body (base64-encoded automatically)' })
  parseHtml(v: string): string {
    return v;
  }
  @Option({ flags: '--text <text>', description: 'Plain-text body' })
  parseText(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm sending the email (spends credit)' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
