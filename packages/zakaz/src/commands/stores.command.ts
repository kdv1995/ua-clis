import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface StoresOptions {
  raw?: boolean;
}

@Command({
  name: 'stores',
  description: 'List all known Zakaz.ua stores.',
})
export class StoresCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StoresOptions): Promise<void> {
    const res = await this.api.stores();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
