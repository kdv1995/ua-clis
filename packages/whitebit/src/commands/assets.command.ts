import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { WhiteBitService } from '../whitebit.service';

interface AssetsOptions {
  raw?: boolean;
}

@Command({
  name: 'assets',
  description: 'List all assets (currencies) supported on the exchange.',
})
export class AssetsCommand extends CommandRunner {
  constructor(
    private readonly api: WhiteBitService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AssetsOptions): Promise<void> {
    const res = await this.api.assets();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
