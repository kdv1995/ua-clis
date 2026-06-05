import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface OrdersGetOptions {
  props?: string;
  raw?: boolean;
}

/** Get orders (POST /api/orders/get/). Read-only. */
@Command({
  name: 'orders-get',
  description: 'Get orders (POST /api/orders/get/).',
})
export class OrdersGetCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersGetOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.getOrders(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of order filters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
