import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { KeyCrmService } from '../keycrm.service';

interface OrdersOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'orders',
  description: "List orders (GET /order). Query via --props, e.g. '{\"limit\":20,\"page\":1}'",
})
export class OrdersCommand extends CommandRunner {
  constructor(
    private readonly api: KeyCrmService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OrdersOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.orders(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params (limit, page, filter[...])' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
