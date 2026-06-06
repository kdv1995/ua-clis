import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { SmsClubService } from '../smsclub.service';

interface BalanceOptions {
  raw?: boolean;
}

@Command({
  name: 'balance',
  description: 'Get the account balance (POST /v1/sms/balance).',
})
export class BalanceCommand extends CommandRunner {
  constructor(
    private readonly api: SmsClubService,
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
