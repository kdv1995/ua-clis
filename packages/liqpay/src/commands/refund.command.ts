import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { LiqPayService } from '../liqpay.service';

interface RefundOptions {
  orderId?: string;
  amount?: number;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Refunds money to the payer (action refund). This moves real money, so it is
 * gated behind --confirm.
 */
@Command({
  name: 'refund',
  description: 'Refund an order (action refund). Moves money; requires --confirm.',
})
export class RefundCommand extends CommandRunner {
  constructor(
    private readonly api: LiqPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: RefundOptions): Promise<void> {
    if (!options.orderId) {
      throw new ConfigError('--order-id <id> is required.');
    }
    if (options.amount === undefined || Number.isNaN(options.amount)) {
      throw new ConfigError('--amount <a> is required and must be a number.');
    }
    if (!options.confirm) {
      throw new CliError(
        'refund returns money to the payer and is irreversible. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.refund(options.orderId, options.amount);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-o, --order-id <id>', description: 'Merchant order_id to refund' })
  parseOrderId(value: string): string {
    return value;
  }

  @Option({ flags: '-a, --amount <a>', description: 'Amount to refund' })
  parseAmount(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({ flags: '--confirm', description: 'Confirm the money-moving refund' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
