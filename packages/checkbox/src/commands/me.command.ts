import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface MeOptions {
  raw?: boolean;
}

@Command({
  name: 'me',
  description: "Fetch the signed-in cashier's profile (GET /api/v1/cashier/me).",
})
export class MeCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: MeOptions): Promise<void> {
    const res = await this.api.me();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
