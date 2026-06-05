import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface DeliveryOptionsOptions {
  raw?: boolean;
}

@Command({
  name: 'delivery-options',
  description: 'List delivery options (GET /delivery_options/list).',
})
export class DeliveryOptionsCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DeliveryOptionsOptions): Promise<void> {
    const res = await this.api.listDeliveryOptions();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
