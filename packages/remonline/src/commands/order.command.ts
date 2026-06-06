import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RemOnlineService } from '../remonline.service';

interface OrderOptions {
  raw?: boolean;
}

@Command({
  name: 'order',
  description: 'Fetch a single work order by id (GET /orders/{id}).',
  arguments: '<id>',
})
export class OrderCommand extends CommandRunner {
  constructor(
    private readonly api: RemOnlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrderOptions): Promise<void> {
    const res = await this.api.order(params[0]);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
