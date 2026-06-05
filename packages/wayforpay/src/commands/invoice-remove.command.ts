import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { WayForPayService } from '../way-for-pay.service';

interface InvoiceRemoveOptions {
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Removes a created invoice (REMOVE_INVOICE). Gated behind --confirm because it
 * deletes a record.
 */
@Command({
  name: 'invoice-remove',
  description: 'Remove a created invoice (REMOVE_INVOICE). Requires --confirm.',
  arguments: '<orderReference>',
})
export class InvoiceRemoveCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InvoiceRemoveOptions): Promise<void> {
    const [orderReference] = params;
    if (!orderReference) {
      throw new ConfigError('<orderReference> argument is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'invoice-remove deletes an invoice. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.removeInvoice(orderReference);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--confirm', description: 'Confirm the invoice-deleting write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
