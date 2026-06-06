import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { DeliveryService } from '../delivery.service';

interface TrackingOptions {
  raw?: boolean;
}

@Command({
  name: 'tracking',
  description: 'Track a shipment by its number (public).',
  arguments: '<number>',
})
export class TrackingCommand extends CommandRunner {
  constructor(
    private readonly api: DeliveryService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: TrackingOptions): Promise<void> {
    const [number] = params;
    if (!number) {
      throw new ConfigError('<number> argument is required.');
    }
    const res = await this.api.tracking(number);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
