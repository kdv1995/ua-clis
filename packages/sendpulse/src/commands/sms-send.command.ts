import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface SmsSendOptions {
  phone?: string[];
  text?: string;
  sender?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends a transactional SMS (POST /sms/send). Sending SMS spends account
 * credit, so it is gated behind --confirm.
 */
@Command({
  name: 'sms-send',
  description: 'Send an SMS (POST /sms/send). Spends credit — requires --confirm.',
})
export class SmsSendCommand extends CommandRunner {
  constructor(
    private readonly api: SendpulseService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SmsSendOptions): Promise<void> {
    const phones = options.phone ?? [];
    if (phones.length === 0) {
      throw new ConfigError('At least one --phone <number> is required.');
    }
    if (!options.text) {
      throw new ConfigError('--text <message> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        `sms-send delivers a real SMS to ${phones.length} recipient(s) and spends credit. ` +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.sendSms({
      phones,
      body: options.text,
      sender: options.sender,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-p, --phone <number...>',
    description: 'Recipient phone number (repeatable)',
  })
  parsePhone(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '-t, --text <message>', description: 'SMS body to send' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '-s, --sender <name>', description: 'Sender name (optional)' })
  parseSender(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm sending the SMS (spends credit)' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
