import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { TurboSmsService } from '../turbosms.service';

interface BalanceOptions {
  raw?: boolean;
}

@Command({
  name: 'balance',
  description: 'Read the account balance (GET /user/balance).',
})
export class BalanceCommand extends CommandRunner {
  constructor(
    private readonly api: TurboSmsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: BalanceOptions): Promise<void> {
    const res = await this.api.balance();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
