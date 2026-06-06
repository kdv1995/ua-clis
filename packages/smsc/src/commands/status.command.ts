import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SmscService } from '../smsc.service';

interface StatusOptions {
  id?: string;
  phone?: string;
  raw?: boolean;
}

@Command({
  name: 'status',
  description: 'Get delivery status of a sent message (GET /sys/status.php).',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: SmscService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusOptions): Promise<void> {
    if (!options.id) {
      throw new ConfigError('--id <messageId> is required.');
    }
    if (!options.phone) {
      throw new ConfigError('--phone <phone> is required.');
    }
    const data = await this.api.status({ id: options.id, phone: options.phone });
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--id <messageId>', description: 'Message id returned by send' })
  parseId(value: string): string {
    return value;
  }

  @Option({ flags: '--phone <phone>', description: 'Recipient phone of the message' })
  parsePhone(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
