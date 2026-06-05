import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface OrdersSetStatusOptions {
  ids?: number[];
  status?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Changes the status of one or more orders (POST /orders/set_status). This is a
 * state-changing write (e.g. accepting, shipping, cancelling), so it is gated
 * behind --confirm.
 */
@Command({
  name: 'orders-set-status',
  description: 'Set status for orders (POST /orders/set_status). Requires --confirm.',
})
export class OrdersSetStatusCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersSetStatusOptions): Promise<void> {
    if (!options.ids || options.ids.length === 0) {
      throw new ConfigError('--ids <comma-list> with at least one order id is required.');
    }
    if (!options.status) {
      throw new ConfigError('--status <status> is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        `orders-set-status changes the status of ${options.ids.length} order(s). ` +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.setOrderStatus(options.ids, options.status);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--ids <list>',
    description: 'Comma-separated list of order ids',
  })
  parseIds(value: string): number[] {
    return value
      .split(',')
      .map((s) => Number.parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n));
  }

  @Option({ flags: '-s, --status <status>', description: 'Target status to set' })
  parseStatus(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the status-change write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
