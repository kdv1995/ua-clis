import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface OrdersListOptions {
  limit?: number;
  lastId?: number;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  raw?: boolean;
}

@Command({
  name: 'orders-list',
  description: 'List orders (GET /orders/list).',
})
export class OrdersListCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersListOptions): Promise<void> {
    const res = await this.api.listOrders({
      limit: options.limit,
      lastId: options.lastId,
      status: options.status,
      dateFrom: options.dateFrom,
      dateTo: options.dateTo,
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

  @Option({ flags: '-s, --status <status>', description: 'Filter by order status' })
  parseStatus(value: string): string {
    return value;
  }

  @Option({ flags: '--date-from <date>', description: 'Filter: orders from this date (ISO 8601)' })
  parseDateFrom(value: string): string {
    return value;
  }

  @Option({ flags: '--date-to <date>', description: 'Filter: orders up to this date (ISO 8601)' })
  parseDateTo(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
