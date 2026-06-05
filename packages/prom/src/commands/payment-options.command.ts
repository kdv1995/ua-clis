import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface PaymentOptionsOptions {
  raw?: boolean;
}

@Command({
  name: 'payment-options',
  description: 'List payment options (GET /payment_options/list).',
})
export class PaymentOptionsCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: PaymentOptionsOptions): Promise<void> {
    const res = await this.api.listPaymentOptions();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
