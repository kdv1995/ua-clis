import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface InvoiceStatusOptions {
  raw?: boolean;
}

@Command({
  name: 'invoice-status',
  description: 'Get an invoice status (GET /api/merchant/invoice/status).',
  arguments: '<invoiceId>',
})
export class InvoiceStatusCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InvoiceStatusOptions): Promise<void> {
    const [invoiceId] = params;
    if (!invoiceId) {
      throw new ConfigError('<invoiceId> is required.');
    }
    const res = await this.api.invoiceStatus(invoiceId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
