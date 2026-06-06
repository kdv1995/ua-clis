import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { SmscService } from '../smsc.service';

interface SendOptions {
  phone?: string;
  text?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends a real message and spends account credit, so it is gated behind
 * --confirm. --phone accepts one or more comma/semicolon-separated recipients
 * (forwarded as the SMSC `phones` param).
 */
@Command({
  name: 'send',
  description: 'Send a message (GET /sys/send.php). Requires --confirm (spends money).',
})
export class SendCommand extends CommandRunner {
  constructor(
    private readonly api: SmscService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SendOptions): Promise<void> {
    if (!options.phone) {
      throw new ConfigError('--phone <phones> is required (comma/semicolon separated).');
    }
    if (!options.text) {
      throw new ConfigError('--text <message> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'send delivers a real message and spends account credit. Re-run with --confirm to proceed.',
        3,
      );
    }
    const data = await this.api.send({ phones: options.phone, message: options.text });
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--phone <phones>', description: 'Recipient phone(s), comma/semicolon separated' })
  parsePhone(value: string): string {
    return value;
  }

  @Option({ flags: '--text <message>', description: 'Message text to send' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the chargeable send action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
