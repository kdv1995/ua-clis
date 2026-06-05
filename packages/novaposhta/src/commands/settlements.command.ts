import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface SettlementsOptions {
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'settlements',
  description: 'Search settlements with fuzzy matching (Address/searchSettlements).',
  arguments: '<query>',
})
export class SettlementsCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: SettlementsOptions): Promise<void> {
    const res = await this.api.searchSettlements(params[0], options.limit ?? 20);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results (default 20)' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
