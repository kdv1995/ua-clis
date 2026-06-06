import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface ReceiptSellOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Registers a fiscal sell receipt (POST /api/v1/receipts/sell). This charges the
 * customer and emits a real fiscal document, so it requires both a --props body
 * (goods, payments, ...) and --confirm.
 */
@Command({
  name: 'receipt-sell',
  description: 'Register a fiscal sell receipt (POST /api/v1/receipts/sell). Requires --confirm.',
})
export class ReceiptSellCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ReceiptSellOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the receipt payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'receipt-sell emits a real fiscal receipt and charges the customer. ' +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.sellReceipt(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the sell-receipt body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the real fiscal receipt-sell operation' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
