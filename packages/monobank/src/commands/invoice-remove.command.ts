import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface InvoiceRemoveOptions {
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Invalidates (removes) an unpaid invoice so it can no longer be paid. This is a
 * destructive state change, so it is gated behind --confirm.
 */
@Command({
  name: 'invoice-remove',
  description: 'Invalidate an invoice (POST /api/merchant/invoice/remove). Requires --confirm.',
  arguments: '<invoiceId>',
})
export class InvoiceRemoveCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InvoiceRemoveOptions): Promise<void> {
    const [invoiceId] = params;
    if (!invoiceId) {
      throw new ConfigError('<invoiceId> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'invoice-remove invalidates the invoice so it can no longer be paid. ' +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.removeInvoice(invoiceId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--confirm', description: 'Confirm the destructive write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
