import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SalesDriveService } from '../salesdrive.service';

interface OrderAddOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real order (order/add) and can affect inventory/fulfilment, so it
 * is gated behind --confirm. The order payload is large and account-specific,
 * so it is supplied as a JSON object via --props and sent as the `data` field.
 */
@Command({
  name: 'order-add',
  description: 'Create an order (order/add). Requires --confirm.',
})
export class OrderAddCommand extends CommandRunner {
  constructor(
    private readonly api: SalesDriveService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrderAddOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the order data payload is required.');
    }
    const data = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'order-add creates a real order. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.orderAdd(data);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object sent as the order `data` payload' })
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
