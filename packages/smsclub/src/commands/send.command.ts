import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SmsClubService } from '../smsclub.service';

interface SendOptions {
  phone?: string[];
  text?: string;
  from?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends an SMS batch (POST /v1/sms/send). This spends real money, so it is
 * gated behind --confirm. `--from` must be a sender name approved for the
 * account (see the `originators` command).
 */
@Command({
  name: 'send',
  description: 'Send an SMS (POST /v1/sms/send). Requires --confirm.',
})
export class SendCommand extends CommandRunner {
  constructor(
    private readonly api: SmsClubService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SendOptions): Promise<void> {
    if (!options.phone || options.phone.length === 0) {
      throw new ConfigError('--phone <p...> is required (one or more recipient numbers).');
    }
    if (!options.text) {
      throw new ConfigError('--text <t> is required (the message body).');
    }
    if (!options.from) {
      throw new ConfigError('--from <s> is required (an approved sender name / src_addr).');
    }
    if (!options.confirm) {
      throw new CliError(
        'send dispatches SMS and spends account funds. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.send({
      phones: options.phone,
      message: options.text,
      from: options.from,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--phone <p...>', description: 'Recipient phone number(s)' })
  parsePhone(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '--text <t>', description: 'Message text' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '--from <s>', description: 'Approved sender name (src_addr)' })
  parseFrom(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the chargeable action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
