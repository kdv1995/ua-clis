import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface SlotsOptions {
  raw?: boolean;
}

@Command({
  name: 'slots',
  description: 'Fetch the delivery schedule (slots) plan for a store.',
  arguments: '<storeId>',
})
export class SlotsCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: SlotsOptions): Promise<void> {
    const [storeId] = params;
    const res = await this.api.slots(storeId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
