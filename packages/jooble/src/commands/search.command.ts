import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { JoobleService } from '../jooble.service';

interface SearchOptions {
  keywords?: string;
  location?: string;
  page?: number;
  raw?: boolean;
}

@Command({
  name: 'search',
  description: 'Search jobs by keywords (and optional location/page).',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: JoobleService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    if (!options.keywords) {
      throw new ConfigError('--keywords <q> is required.');
    }
    const res = await this.api.search({
      keywords: options.keywords,
      location: options.location,
      page: options.page,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-k, --keywords <q>', description: 'Search keywords (required)' })
  parseKeywords(value: string): string {
    return value;
  }

  @Option({ flags: '-l, --location <l>', description: 'Filter by location' })
  parseLocation(value: string): string {
    return value;
  }

  @Option({ flags: '-p, --page <n>', description: 'Results page number' })
  parsePage(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
