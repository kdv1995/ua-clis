import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { KeyCrmService } from '../keycrm.service';

interface OrderOptions {
  raw?: boolean;
}

@Command({
  name: 'order',
  description: 'Fetch a single order by id (GET /order/{id}).',
  arguments: '<id>',
})
export class OrderCommand extends CommandRunner {
  constructor(
    private readonly api: KeyCrmService,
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
