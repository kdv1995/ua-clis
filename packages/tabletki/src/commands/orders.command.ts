import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { TabletkiService } from '../tabletki.service';

interface OrdersOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'orders',
  description: 'List new orders (GET /api/Orders).',
})
export class OrdersCommand extends CommandRunner {
  constructor(
    private readonly api: TabletkiService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.orders(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
