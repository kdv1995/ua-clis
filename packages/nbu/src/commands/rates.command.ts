import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NbuService } from '../nbu.service';

interface RatesOptions {
  code?: string;
  date?: string;
  raw?: boolean;
}

@Command({
  name: 'rates',
  description:
    'Official UAH exchange rates. Omit flags for all current rates; --code for one currency; --date for a historical rate.',
})
export class RatesCommand extends CommandRunner {
  constructor(
    private readonly api: NbuService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: RatesOptions): Promise<void> {
    const res = await this.api.rates({ code: options.code, date: options.date });
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--code <ccy>',
    description: 'ISO currency code, e.g. usd (default: all currencies)',
  })
  parseCode(value: string): string {
    return value;
  }

  @Option({
    flags: '--date <YYYYMMDD>',
    description: 'Historical date as YYYYMMDD (default: current rate)',
  })
  parseDate(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
