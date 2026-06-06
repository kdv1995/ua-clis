import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OpenDataService } from '../opendata.service';

interface SearchOptions {
  query?: string;
  rows?: number;
  raw?: boolean;
}

@Command({
  name: 'search',
  description: 'Full-text dataset search (CKAN package_search).',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: OpenDataService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    const res = await this.api.packageSearch(options.query ?? '', options.rows ?? 20);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-q, --query <q>', description: 'Search query string' })
  parseQuery(value: string): string {
    return value;
  }

  @Option({ flags: '-n, --rows <n>', description: 'Max results (default 20)' })
  parseRows(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
