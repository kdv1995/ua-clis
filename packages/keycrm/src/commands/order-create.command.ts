import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { KeyCrmService } from '../keycrm.service';

interface OrderCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real order (POST /order) and may trigger downstream automations,
 * so it is gated behind --confirm. The payload is account-specific, so it is
 * supplied as a JSON object via --props.
 */
@Command({
  name: 'order-create',
  description: 'Create an order (POST /order). Requires --confirm.',
})
export class OrderCreateCommand extends CommandRunner {
  constructor(
    private readonly api: KeyCrmService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrderCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the order payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'order-create writes a real order to KeyCRM. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createOrder(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the order payload' })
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
