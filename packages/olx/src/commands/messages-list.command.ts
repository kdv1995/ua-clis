import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface MessagesListOptions {
  offset?: number;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'messages-list',
  description: 'List messages in a thread (GET /threads/{id}/messages).',
  arguments: '<threadId>',
})
export class MessagesListCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: MessagesListOptions): Promise<void> {
    const [threadId] = params;
    if (!threadId) {
      throw new ConfigError('A <threadId> argument is required.');
    }
    const res = await this.api.listMessages(threadId, {
      offset: options.offset,
      limit: options.limit,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-o, --offset <n>', description: 'Pagination offset' })
  parseOffset(value: string): number {
    return Number.parseInt(value, 10);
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
