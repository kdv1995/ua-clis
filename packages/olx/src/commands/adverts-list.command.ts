import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertsListOptions {
  offset?: number;
  limit?: number;
  categoryId?: number;
  status?: string;
  raw?: boolean;
}

@Command({
  name: 'adverts-list',
  description: 'List your adverts (GET /adverts).',
})
export class AdvertsListCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AdvertsListOptions): Promise<void> {
    const res = await this.api.listAdverts({
      offset: options.offset,
      limit: options.limit,
      categoryId: options.categoryId,
      status: options.status,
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

  @Option({ flags: '--category-id <id>', description: 'Filter by category id' })
  parseCategoryId(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({
    flags: '--status <status>',
    description: 'Filter by status (e.g. active | disabled | removed)',
  })
  parseStatus(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
