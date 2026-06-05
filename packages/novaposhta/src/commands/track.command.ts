import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface TrackOptions {
  phone?: string;
  raw?: boolean;
}

@Command({
  name: 'track',
  description: 'Track one or more parcels by tracking number.',
  arguments: '<numbers...>',
})
export class TrackCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(numbers: string[], options: TrackOptions): Promise<void> {
    const res = await this.api.track(numbers, options.phone);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({
    flags: '-p, --phone <phone>',
    description: 'Sender/recipient phone for full status detail',
  })
  parsePhone(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
