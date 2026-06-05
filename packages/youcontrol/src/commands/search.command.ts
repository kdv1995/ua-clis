import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { YouControlService } from '../youcontrol.service';

interface SearchOptions {
  query?: string;
  raw?: boolean;
}

@Command({
  name: 'search',
  description: 'Free-text counterparty search (GET /search?query=...).',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: YouControlService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    if (!options.query) {
      throw new ConfigError('--query <q> is required.');
    }
    const res = await this.api.search(options.query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-q, --query <q>', description: 'Search text (company name, code, etc.)' })
  parseQuery(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
