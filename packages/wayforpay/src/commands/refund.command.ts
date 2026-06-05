import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { WayForPayService } from '../way-for-pay.service';

interface RefundOptions {
  order?: string;
  amount?: number;
  currency?: string;
  comment?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Refunds money to the customer, so it is gated behind --confirm.
 */
@Command({
  name: 'refund',
  description: 'Refund an order (REFUND). Moves money — requires --confirm.',
})
export class RefundCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: RefundOptions): Promise<void> {
    if (!options.order) {
      throw new ConfigError('--order <orderReference> is required.');
    }
    if (options.amount === undefined) {
      throw new ConfigError('--amount <amount> is required.');
    }
    if (!options.currency) {
      throw new ConfigError('--currency <currency> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        'refund moves money back to the customer. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.refund(
      options.order,
      options.amount,
      options.currency,
      options.comment,
    );
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--order <orderReference>', description: 'Order reference to refund' })
  parseOrder(value: string): string {
    return value;
  }

  @Option({ flags: '--amount <amount>', description: 'Amount to refund' })
  parseAmount(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({ flags: '--currency <currency>', description: 'Currency code, e.g. UAH' })
  parseCurrency(value: string): string {
    return value;
  }

  @Option({ flags: '--comment <comment>', description: 'Optional refund comment' })
  parseComment(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the money-moving refund action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
