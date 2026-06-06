import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, getEnv } from '@ua-cli/core';
import { TurboSmsService } from '../turbosms.service';

interface SendOptions {
  phone?: string[];
  text?: string;
  sender?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends an SMS to one or more recipients (POST /message/send). Sending spends
 * the account balance, so it is gated behind --confirm. The sender name comes
 * from --sender or the TURBOSMS_SENDER env var (must be an approved alpha-name).
 */
@Command({
  name: 'send',
  description: 'Send an SMS to one or more phones (POST /message/send). Requires --confirm.',
})
export class SendCommand extends CommandRunner {
  constructor(
    private readonly api: TurboSmsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SendOptions): Promise<void> {
    const recipients = options.phone ?? [];
    if (recipients.length === 0) {
      throw new ConfigError('--phone <p...> is required (repeat for multiple recipients).');
    }
    if (options.text === undefined) {
      throw new ConfigError('--text <t> is required.');
    }
    const sender = options.sender ?? getEnv('TURBOSMS_SENDER');
    if (sender === undefined) {
      throw new ConfigError('--sender <s> is required (or set TURBOSMS_SENDER).');
    }
    if (!options.confirm) {
      throw new CliError(
        'send dispatches SMS and spends your TurboSMS balance. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.send({ recipients, sender, text: options.text });
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-p, --phone <phone>',
    description: 'Recipient phone in international format (repeat for multiple)',
  })
  parsePhone(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '-t, --text <text>', description: 'Message text' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '-s, --sender <sender>', description: 'Approved sender name (alpha-name)' })
  parseSender(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm sending (spends balance)' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
