import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { TabletkiService } from '../tabletki.service';

interface OrdersByDateOptions {
  raw?: boolean;
}

@Command({
  name: 'orders-by-date',
  description: 'List orders for a branch on a date (GET /api/OrdersByDate/{branchID}/{dateStr}).',
  arguments: '<branchId> <dateStr>',
})
export class OrdersByDateCommand extends CommandRunner {
  constructor(
    private readonly api: TabletkiService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrdersByDateOptions): Promise<void> {
    const [branchId, dateStr] = params;
    const res = await this.api.ordersByDate(branchId, dateStr);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
