import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface InvoiceCancelOptions {
  amount?: number;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Refunds a paid invoice (full or partial). This moves money back to the
 * customer, so it is gated behind --confirm. `amount` is in kopiykas; omit it
 * for a full refund.
 */
@Command({
  name: 'invoice-cancel',
  description: 'Refund a paid invoice (POST /api/merchant/invoice/cancel). Requires --confirm.',
  arguments: '<invoiceId>',
})
export class InvoiceCancelCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InvoiceCancelOptions): Promise<void> {
    const [invoiceId] = params;
    if (!invoiceId) {
      throw new ConfigError('<invoiceId> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'invoice-cancel refunds money to the customer. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.cancelInvoice(invoiceId, options.amount);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--amount <kopiykas>',
    description: 'Partial refund amount in kopiykas (omit for a full refund)',
  })
  parseAmount(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--confirm', description: 'Confirm the refund (money movement)' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
