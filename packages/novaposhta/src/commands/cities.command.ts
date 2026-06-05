import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface CitiesOptions {
  find?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'cities',
  description: 'List/search Nova Poshta cities (Address/getCities).',
})
export class CitiesCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CitiesOptions): Promise<void> {
    const res = await this.api.getCities(options.find, options.limit ?? 20);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-f, --find <query>', description: 'Filter cities by name substring' })
  parseFind(value: string): string {
    return value;
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results (default 20)' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
