import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { WhiteBitService } from '../whitebit.service';

interface MarketsOptions {
  raw?: boolean;
}

@Command({
  name: 'markets',
  description: 'List all tradable markets and their trading rules.',
})
export class MarketsCommand extends CommandRunner {
  constructor(
    private readonly api: WhiteBitService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: MarketsOptions): Promise<void> {
    const res = await this.api.markets();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
