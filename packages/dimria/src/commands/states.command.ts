import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

interface StatesOptions {
  raw?: boolean;
}

@Command({
  name: 'states',
  description: 'List states/regions dictionary (GET /dom/states).',
})
export class StatesCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatesOptions): Promise<void> {
    const res = await this.api.getStates();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
