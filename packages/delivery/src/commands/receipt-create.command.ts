import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { DeliveryService } from '../delivery.service';

interface ReceiptCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a receipt / TTN (PostCreateReceipts). This is a signed write that
 * produces a billable shipping document, so it is gated behind --confirm.
 */
@Command({
  name: 'receipt-create',
  description: 'Create a receipt/TTN (PostCreateReceipts). Signed write — requires --confirm.',
})
export class ReceiptCreateCommand extends CommandRunner {
  constructor(
    private readonly api: DeliveryService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ReceiptCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the receipt payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'receipt-create creates a billable shipping document. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createReceipt(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the receipt payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the signed receipt-creating write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
