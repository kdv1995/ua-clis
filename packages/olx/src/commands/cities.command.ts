import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface CitiesOptions {
  raw?: boolean;
}

@Command({
  name: 'cities',
  description: 'List OLX cities (GET /cities).',
})
export class CitiesCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CitiesOptions): Promise<void> {
    const res = await this.api.getCities();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
