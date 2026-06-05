import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ClientsListOptions {
  limit?: number;
  lastId?: number;
  raw?: boolean;
}

@Command({
  name: 'clients-list',
  description: 'List clients (GET /clients/list).',
})
export class ClientsListCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ClientsListOptions): Promise<void> {
    const res = await this.api.listClients({
      limit: options.limit,
      lastId: options.lastId,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results per page' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--last-id <id>', description: 'Pagination cursor: last id from prior page' })
  parseLastId(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
