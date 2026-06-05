import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ProductsListOptions {
  limit?: number;
  lastId?: number;
  groupId?: number;
  raw?: boolean;
}

@Command({
  name: 'products-list',
  description: 'List products (GET /products/list).',
})
export class ProductsListCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ProductsListOptions): Promise<void> {
    const res = await this.api.listProducts({
      limit: options.limit,
      lastId: options.lastId,
      groupId: options.groupId,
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

  @Option({ flags: '-g, --group-id <id>', description: 'Filter by product group id' })
  parseGroupId(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
