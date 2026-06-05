import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { LayboardService } from '../layboard.service';

interface VacanciesOptions {
  locale?: 'ua';
  type?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'vacancies',
  description: 'List the latest Layboard listings via RSS (mixes vacancies and resumes).',
})
export class VacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: LayboardService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VacanciesOptions): Promise<void> {
    const feed = await this.api.latest({ locale: options.locale, type: options.type });
    const items = options.limit ? feed.items.slice(0, options.limit) : feed.items;
    this.out.print({ title: feed.title, count: items.length, items }, { raw: options.raw });
  }

  @Option({ flags: '--locale <code>', description: 'Locale variant; "ua" fetches /ua/rss' })
  parseLocale(value: string): 'ua' | undefined {
    return value === 'ua' ? 'ua' : undefined;
  }

  @Option({ flags: '--type <type>', description: 'Feed type filter, e.g. vacancy' })
  parseType(value: string): string {
    return value;
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max items to print' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
