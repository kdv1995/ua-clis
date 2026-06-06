import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { TurboSmsService } from '../turbosms.service';

interface StatusOptions {
  id?: string[];
  raw?: boolean;
}

@Command({
  name: 'status',
  description: 'Get delivery status for sent messages (POST /message/status).',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: TurboSmsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusOptions): Promise<void> {
    const ids = options.id ?? [];
    if (ids.length === 0) {
      throw new ConfigError('--id <id...> is required (repeat for multiple message ids).');
    }
    const res = await this.api.status(ids);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-i, --id <id>',
    description: 'Message id to query (repeat for multiple)',
  })
  parseId(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
