import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NazkService } from '../nazk.service';

interface CountriesOptions {
  raw?: boolean;
}

@Command({
  name: 'countries',
  description: 'List the country reference used across declarations.',
})
export class CountriesCommand extends CommandRunner {
  constructor(
    private readonly api: NazkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CountriesOptions): Promise<void> {
    const res = await this.api.countries();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
