import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { CareerjetService } from '../careerjet.service';

interface SearchOptions {
  keywords?: string;
  location?: string;
  page?: number;
  pagesize?: number;
  sort?: string;
  locale?: string;
  raw?: boolean;
}

@Command({
  name: 'search',
  description: 'Search jobs by keywords (and optional location, sort, paging).',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: CareerjetService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    const res = await this.api.search({
      keywords: options.keywords,
      location: options.location,
      page: options.page,
      pagesize: options.pagesize,
      sort: options.sort,
      localeCode: options.locale,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--keywords <q>', description: 'Search keywords/query' })
  parseKeywords(value: string): string {
    return value;
  }

  @Option({ flags: '--location <l>', description: 'Location filter (city/region)' })
  parseLocation(value: string): string {
    return value;
  }

  @Option({ flags: '--page <n>', description: 'Result page number' })
  parsePage(value: string): number {
    return Number(value);
  }

  @Option({ flags: '--pagesize <n>', description: 'Results per page' })
  parsePagesize(value: string): number {
    return Number(value);
  }

  @Option({
    flags: '--sort <s>',
    description: 'Sort order: relevance | date | salary',
  })
  parseSort(value: string): string {
    return value;
  }

  @Option({
    flags: '--locale <code>',
    description: "locale_code, e.g. uk_UA (default), en_GB",
  })
  parseLocale(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
