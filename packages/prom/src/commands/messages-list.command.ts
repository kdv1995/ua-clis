import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface MessagesListOptions {
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'messages-list',
  description: 'List messages (GET /messages/list).',
})
export class MessagesListCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: MessagesListOptions): Promise<void> {
    const res = await this.api.listMessages({ limit: options.limit });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results per page' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
