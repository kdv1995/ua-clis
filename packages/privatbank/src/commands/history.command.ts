import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { PrivatBankService } from '../privatbank.service';

interface HistoryOptions {
  date?: string;
  raw?: boolean;
}

@Command({
  name: 'history',
  description: 'Archive exchange rates for a day: --date <DD.MM.YYYY> (~4 years back).',
})
export class HistoryCommand extends CommandRunner {
  constructor(
    private readonly api: PrivatBankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: HistoryOptions): Promise<void> {
    if (!options.date) {
      throw new ConfigError('--date <DD.MM.YYYY> is required for the history command');
    }
    const res = await this.api.history(options.date);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--date <DD.MM.YYYY>',
    description: 'Archive date in DD.MM.YYYY format (e.g. 01.12.2024)',
  })
  parseDate(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
