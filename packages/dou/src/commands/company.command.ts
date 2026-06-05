import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { DouService } from '../dou.service';

interface CompanyOptions {
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'company',
  description: 'List a company’s DOU vacancies by slug (e.g. ukrsibbank).',
  arguments: '<slug>',
})
export class CompanyCommand extends CommandRunner {
  constructor(
    private readonly api: DouService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyOptions): Promise<void> {
    const feed = await this.api.companyFeed(params[0]);
    const items = options.limit ? feed.items.slice(0, options.limit) : feed.items;
    this.out.print({ title: feed.title, count: items.length, items }, { raw: options.raw });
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
