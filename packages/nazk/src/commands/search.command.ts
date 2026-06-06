import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { NazkService } from '../nazk.service';

interface SearchOptions {
  query?: string;
  year?: number;
  page?: number;
  props?: string;
  raw?: boolean;
}

/**
 * Search asset declarations. Explicit flags (--query/--year/--page) are merged
 * on top of any --props JSON, so flags win on conflict.
 */
@Command({
  name: 'search',
  description:
    "Search declarations: [--query <q>] [--year <y>] [--page <n>] [--props '{\"k\":\"v\"}']",
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: NazkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    const base = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const query: Record<string, unknown> = { ...base };
    if (options.query !== undefined) {
      query.query = options.query;
    }
    if (options.year !== undefined) {
      query.declaration_year = options.year;
    }
    if (options.page !== undefined) {
      query.page = options.page;
    }
    const res = await this.api.search(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--query <q>', description: 'Full-text query (3-255 chars)' })
  parseQuery(value: string): string {
    return value;
  }

  @Option({ flags: '--year <y>', description: 'Declaration year (>= 2015)' })
  parseYear(value: string): number {
    return Number(value);
  }

  @Option({ flags: '--page <n>', description: 'Page number (1-100)' })
  parsePage(value: string): number {
    return Number(value);
  }

  @Option({ flags: '--props <json>', description: 'JSON object of extra query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
