import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { DjinniService } from '../djinni.service';

interface VacanciesOptions {
  keyword?: string;
  expLevel?: string;
  location?: string;
  salary?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'vacancies',
  description: 'List Djinni vacancies via RSS, optionally filtered by tech/experience/location/salary.',
})
export class VacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: DjinniService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VacanciesOptions): Promise<void> {
    const feed = await this.api.vacancies({
      primaryKeyword: options.keyword,
      expLevel: options.expLevel,
      location: options.location,
      salary: options.salary,
    });
    const items = options.limit ? feed.items.slice(0, options.limit) : feed.items;
    this.out.print({ title: feed.title, count: items.length, items }, { raw: options.raw });
  }

  @Option({ flags: '--keyword <tech>', description: 'Primary keyword / tech, e.g. Python, Java, QA' })
  parseKeyword(value: string): string {
    return value;
  }

  @Option({ flags: '--exp-level <level>', description: 'Experience level, e.g. no_exp, 1y, 2y' })
  parseExpLevel(value: string): string {
    return value;
  }

  @Option({ flags: '--location <name>', description: 'Location / region, e.g. kyiv, remote' })
  parseLocation(value: string): string {
    return value;
  }

  @Option({ flags: '--salary <amount>', description: 'Minimum salary expectation, e.g. 3000' })
  parseSalary(value: string): string {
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
