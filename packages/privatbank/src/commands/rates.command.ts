import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PrivatBankService } from '../privatbank.service';

interface RatesOptions {
  coursid?: number;
  raw?: boolean;
}

@Command({
  name: 'rates',
  description: 'Current exchange rates (--coursid 5 = cash [default], 11 = cashless).',
})
export class RatesCommand extends CommandRunner {
  constructor(
    private readonly api: PrivatBankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: RatesOptions): Promise<void> {
    const res = await this.api.rates({ coursid: options.coursid });
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--coursid <n>',
    description: 'Course id: 5 = cash (default), 11 = cashless',
  })
  parseCoursid(value: string): number {
    return Number(value);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
