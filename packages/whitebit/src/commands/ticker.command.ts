import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { WhiteBitService } from '../whitebit.service';

interface TickerOptions {
  market?: string;
  raw?: boolean;
}

/**
 * WhiteBIT returns tickers for all markets as an object keyed by market name.
 * With --market we return just that key; without it, the whole object.
 */
@Command({
  name: 'ticker',
  description: 'Show tickers for all markets, or one with --market <m>.',
})
export class TickerCommand extends CommandRunner {
  constructor(
    private readonly api: WhiteBitService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: TickerOptions): Promise<void> {
    const all = await this.api.ticker<Record<string, unknown>>();
    const res = options.market ? all[options.market] : all;
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-m, --market <market>',
    description: 'Filter to a single market, e.g. BTC_USDT',
  })
  parseMarket(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
