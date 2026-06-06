import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SmsClubService } from '../smsclub.service';

interface StatusOptions {
  id?: string[];
  raw?: boolean;
}

@Command({
  name: 'status',
  description: 'Get delivery status for message id(s) (POST /v1/sms/status).',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: SmsClubService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusOptions): Promise<void> {
    if (!options.id || options.id.length === 0) {
      throw new ConfigError('--id <id...> is required (one or more message ids).');
    }
    const res = await this.api.status(options.id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--id <id...>', description: 'Message id(s) to look up' })
  parseId(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
