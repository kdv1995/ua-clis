import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface StatementOptions {
  from?: number;
  to?: number;
  raw?: boolean;
}

@Command({
  name: 'statement',
  description: 'List settled merchant payments (GET /api/merchant/statement).',
})
export class StatementCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: StatementOptions): Promise<void> {
    if (options.from === undefined) {
      throw new ConfigError('--from <unix> is required (UTC Unix seconds).');
    }
    const res = await this.api.statement(options.from, options.to);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--from <unix>', description: 'Period start, UTC Unix seconds' })
  parseFrom(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--to <unix>', description: 'Period end, UTC Unix seconds (default: now)' })
  parseTo(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
