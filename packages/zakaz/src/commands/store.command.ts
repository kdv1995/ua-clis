import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface StoreOptions {
  raw?: boolean;
}

@Command({
  name: 'store',
  description: 'Fetch a single store by id.',
  arguments: '<id>',
})
export class StoreCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: StoreOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.store(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
