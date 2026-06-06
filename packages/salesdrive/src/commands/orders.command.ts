import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { SalesDriveService } from '../salesdrive.service';

interface OrdersOptions {
  props?: string;
  raw?: boolean;
}

/**
 * List orders (POST /api/order/list/). The list body (page, filter, ...) is
 * account-specific, so it is supplied as a JSON object via --props.
 */
@Command({
  name: 'orders',
  description: 'List orders (order/list). Optional --props \'{"page":1,"filter":{...}}\'.',
})
export class OrdersCommand extends CommandRunner {
  constructor(
    private readonly api: SalesDriveService,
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

  @Option({ flags: '--props <json>', description: 'JSON object of order/list properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
