import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { SpendingService } from '../spending.service';

interface TransactionsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'transactions',
  description:
    "Treasury budget transactions. Filter via --props '{\"edrpou\":\"...\",\"dateFrom\":\"2024-01-01\"}'",
})
export class TransactionsCommand extends CommandRunner {
  constructor(
    private readonly api: SpendingService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: TransactionsOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.transactions(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--props <json>',
    description:
      'JSON filters forwarded as query params (edrpou, amountFrom, amountTo, cpv, dateFrom, dateTo, page, ...)',
  })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
