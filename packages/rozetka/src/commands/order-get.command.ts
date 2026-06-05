import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface OrderGetOptions {
  raw?: boolean;
}

@Command({
  name: 'order-get',
  description: 'Fetch a single order by id (GET /orders/{id}).',
  arguments: '<id>',
})
export class OrderGetCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrderGetOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An order <id> argument is required.');
    }
    const res = await this.api.getOrder(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
