import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { WayForPayService } from '../way-for-pay.service';

interface StatusOptions {
  raw?: boolean;
}

@Command({
  name: 'status',
  description: 'Check the status of an order (CHECK_STATUS).',
  arguments: '<orderReference>',
})
export class StatusCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: StatusOptions): Promise<void> {
    const [orderReference] = params;
    if (!orderReference) {
      throw new ConfigError('<orderReference> argument is required.');
    }
    const res = await this.api.checkStatus(orderReference);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
