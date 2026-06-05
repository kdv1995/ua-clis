import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { PortmoneService } from '../portmone.service';

interface StatusOptions {
  order?: string;
  raw?: boolean;
}

/**
 * Read-only payment status lookup by the merchant's shop order number via the
 * gateway `result` method.
 */
@Command({
  name: 'status',
  description: 'Look up payment status by shop order number (gateway result method).',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: PortmoneService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatusOptions): Promise<void> {
    if (!options.order) {
      throw new ConfigError('--order <shopOrderNumber> is required.');
    }
    const res = await this.api.status(options.order);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-o, --order <shopOrderNumber>',
    description: 'Merchant shop order number to look up',
  })
  parseOrder(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
