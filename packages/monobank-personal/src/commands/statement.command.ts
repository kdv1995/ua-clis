import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { MonobankPersonalService } from '../monobank-personal.service';

interface StatementOptions {
  raw?: boolean;
}

/**
 * Account statement for a time window (GET /personal/statement/{account}/{from}/{to}).
 * `account` is the account id ('0' = the default account); `from`/`to` are UTC
 * Unix seconds. The window must be <= 31 days + 1h and is rate-limited to roughly
 * one request per 60 seconds by monobank.
 */
@Command({
  name: 'statement',
  description:
    'Account statement (GET /personal/statement/{account}/{from}/{to}). ' +
    "account '0' = default; from/to are UTC Unix seconds.",
  arguments: '<account> <from> <to>',
})
export class StatementCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankPersonalService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: StatementOptions): Promise<void> {
    const [account, fromArg, toArg] = params;
    if (!account || !fromArg || !toArg) {
      throw new ConfigError(
        "<account> <from> <to> are required (account '0' = default; from/to are UTC Unix seconds).",
      );
    }
    const from = Number.parseInt(fromArg, 10);
    const to = Number.parseInt(toArg, 10);
    if (Number.isNaN(from) || Number.isNaN(to)) {
      throw new ConfigError('<from> and <to> must be integers (UTC Unix seconds).');
    }
    const res = await this.api.statement(account, from, to);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
