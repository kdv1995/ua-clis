import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { RemOnlineService } from '../remonline.service';

interface OrdersOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'orders',
  description:
    "List work orders (GET /orders/). Query via --props, e.g. '{\"page\":1,\"branch_id\":12}'",
})
export class OrdersCommand extends CommandRunner {
  constructor(
    private readonly api: RemOnlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.orders(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params (page, branch_id, ...)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
