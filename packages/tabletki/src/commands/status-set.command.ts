import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { TabletkiService } from '../tabletki.service';

interface StatusSetOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Updates an order's status (POST /api/Orders/newStatus) — a real write against
 * a customer's order, so it is gated behind --confirm. The payload
 * ({ orderId, status, ... }) is account- and order-specific, so it is supplied
 * as a JSON object via --props.
 */
@Command({
  name: 'status-set',
  description: 'Update an order status (POST /api/Orders/newStatus). Requires --confirm.',
})
export class StatusSetCommand extends CommandRunner {
  constructor(
    private readonly api: TabletkiService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusSetOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with { orderId, status, ... } is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'status-set changes a real order status. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.setStatus(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object: { orderId, status, ... }' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the order-status write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
