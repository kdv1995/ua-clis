import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { LiqPayService } from '../liqpay.service';

interface StatusOptions {
  orderId?: string;
  raw?: boolean;
}

@Command({
  name: 'status',
  description: 'Look up payment status for a merchant order id (action status).',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: LiqPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusOptions): Promise<void> {
    if (!options.orderId) {
      throw new ConfigError('--order-id <id> is required.');
    }
    const res = await this.api.status(options.orderId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-o, --order-id <id>', description: 'Merchant order_id to look up' })
  parseOrderId(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
