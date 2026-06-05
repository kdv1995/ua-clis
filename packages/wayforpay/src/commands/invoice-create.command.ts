import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { WayForPayService, CreateInvoiceParams } from '../way-for-pay.service';

interface InvoiceCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a payment invoice (CREATE_INVOICE / Purchase). The payload is
 * account-specific (order, amount, product arrays) so it is supplied as a JSON
 * object via --props. Gated behind --confirm because it creates a billable record.
 */
@Command({
  name: 'invoice-create',
  description: 'Create a payment invoice (CREATE_INVOICE). Requires --confirm.',
})
export class InvoiceCreateCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: InvoiceCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the invoice payload is required.');
    }
    const props = parseJson<CreateInvoiceParams>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'invoice-create creates a billable invoice. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createInvoice(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of CREATE_INVOICE properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the invoice-creating write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
