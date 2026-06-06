import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { WhiteBitService } from '../whitebit.service';

interface OrderbookOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'orderbook',
  description:
    "Order book for a market: orderbook <market> --props '{\"limit\":50,\"level\":0}'",
  arguments: '<market>',
})
export class OrderbookCommand extends CommandRunner {
  constructor(
    private readonly api: WhiteBitService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: OrderbookOptions): Promise<void> {
    const [market] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.orderbook(market, props);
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
