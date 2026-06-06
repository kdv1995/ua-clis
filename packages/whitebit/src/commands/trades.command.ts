import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { WhiteBitService } from '../whitebit.service';

interface TradesOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'trades',
  description: "Recent trades for a market: trades <market> --props '{\"type\":\"buy\"}'",
  arguments: '<market>',
})
export class TradesCommand extends CommandRunner {
  constructor(
    private readonly api: WhiteBitService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: TradesOptions): Promise<void> {
    const [market] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.trades(market, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object forwarded as query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
