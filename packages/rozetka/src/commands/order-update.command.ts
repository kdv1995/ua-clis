import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface OrderUpdateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Edits an existing order's purchase lines (PUT /orders/{id}). This mutates a
 * real order, so it is gated behind --confirm. The body shape is
 * account-specific (e.g. { purchases: [{ id, quantity }] }), so it is supplied
 * as a JSON object via --props.
 */
@Command({
  name: 'order-update',
  description: 'Edit an order (PUT /orders/{id}). Requires --confirm.',
  arguments: '<id>',
})
export class OrderUpdateCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrderUpdateOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An order <id> argument is required.');
    }
    if (!options.props) {
      throw new ConfigError('--props <json> with the order update payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        `order-update modifies order ${id}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.updateOrder(id, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the order update body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the order-modifying write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
