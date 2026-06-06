import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { SmscService } from '../smsc.service';

interface BalanceOptions {
  raw?: boolean;
}

@Command({
  name: 'balance',
  description: 'Get account balance (GET /sys/balance.php).',
})
export class BalanceCommand extends CommandRunner {
  constructor(
    private readonly api: SmscService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: BalanceOptions): Promise<void> {
    const data = await this.api.balance();
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
