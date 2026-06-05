import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface BusinessTypesOptions {
  raw?: boolean;
}

@Command({
  name: 'business-types',
  description: 'List seller business types (GET /markets/business-types).',
})
export class BusinessTypesCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: BusinessTypesOptions): Promise<void> {
    const res = await this.api.getBusinessTypes();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
