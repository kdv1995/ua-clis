import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SatService } from '../sat.service';

interface TrackingOptions {
  raw?: boolean;
}

@Command({
  name: 'tracking',
  description: 'Track a shipment by its number.',
  arguments: '<number>',
})
export class TrackingCommand extends CommandRunner {
  constructor(
    private readonly api: SatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: TrackingOptions): Promise<void> {
    const [number] = params;
    if (!number) {
      throw new ConfigError('A <number> argument (shipment number) is required.');
    }
    const data = await this.api.tracking(number);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
