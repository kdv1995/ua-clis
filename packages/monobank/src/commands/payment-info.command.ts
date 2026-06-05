import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface PaymentInfoOptions {
  raw?: boolean;
}

@Command({
  name: 'payment-info',
  description: 'Get card payment details for an invoice (GET /api/merchant/invoice/payment-info).',
  arguments: '<invoiceId>',
})
export class PaymentInfoCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: PaymentInfoOptions): Promise<void> {
    const [invoiceId] = params;
    if (!invoiceId) {
      throw new ConfigError('<invoiceId> is required.');
    }
    const res = await this.api.paymentInfo(invoiceId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
