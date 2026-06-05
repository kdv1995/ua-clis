import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface OrdersSaveOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Save/update orders (POST /api/orders/save/). This mutates store order data,
 * so it is gated behind --confirm. The payload (e.g. { orders: [...] }) is
 * supplied as a JSON object via --props.
 */
@Command({
  name: 'orders-save',
  description: 'Save/update orders (POST /api/orders/save/). Requires --confirm.',
})
export class OrdersSaveCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersSaveOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the orders/save payload (e.g. {"orders":[...]}) is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'orders-save modifies store order data. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.saveOrders(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the orders/save payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
