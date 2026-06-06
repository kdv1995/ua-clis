import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { SalesDriveService } from '../salesdrive.service';

interface OrderOptions {
  raw?: boolean;
}

@Command({
  name: 'order',
  description: 'Fetch a single order by id (order/get).',
  arguments: '<id>',
})
export class OrderCommand extends CommandRunner {
  constructor(
    private readonly api: SalesDriveService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrderOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.order(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
