import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface DetailsOptions {
  raw?: boolean;
}

@Command({
  name: 'details',
  description: 'Get merchant details (GET /api/merchant/details).',
})
export class DetailsCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DetailsOptions): Promise<void> {
    const res = await this.api.details();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
