import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { DouService } from '../dou.service';

interface VacanciesOptions {
  category?: string;
  city?: string;
  search?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'vacancies',
  description: 'List DOU vacancies via RSS, optionally filtered by category/city/search.',
})
export class VacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: DouService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VacanciesOptions): Promise<void> {
    const feed = await this.api.vacancies({
      category: options.category,
      city: options.city,
      search: options.search,
    });
    const items = options.limit ? feed.items.slice(0, options.limit) : feed.items;
    this.out.print({ title: feed.title, count: items.length, items }, { raw: options.raw });
  }

  @Option({ flags: '--category <name>', description: 'Category, e.g. Python, Java, QA' })
  parseCategory(value: string): string {
    return value;
  }

  @Option({ flags: '--city <name>', description: 'City, e.g. Kyiv, Lviv' })
  parseCity(value: string): string {
    return value;
  }

  @Option({ flags: '-s, --search <query>', description: 'Free-text search query' })
  parseSearch(value: string): string {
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
