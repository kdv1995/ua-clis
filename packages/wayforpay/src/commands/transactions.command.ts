import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { WayForPayService } from '../way-for-pay.service';

interface TransactionsOptions {
  from?: number;
  to?: number;
  raw?: boolean;
}

@Command({
  name: 'transactions',
  description: 'List transactions in a Unix-timestamp range (TRANSACTION_LIST).',
})
export class TransactionsCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: TransactionsOptions): Promise<void> {
    if (options.from === undefined || options.to === undefined) {
      throw new ConfigError('--from <dateBegin> and --to <dateEnd> (Unix timestamps) are required.');
    }
    const res = await this.api.transactionList(options.from, options.to);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--from <dateBegin>', description: 'Range start as a Unix timestamp (seconds)' })
  parseFrom(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--to <dateEnd>', description: 'Range end as a Unix timestamp (seconds)' })
  parseTo(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
