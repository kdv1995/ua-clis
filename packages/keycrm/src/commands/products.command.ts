import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { KeyCrmService } from '../keycrm.service';

interface ProductsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'products',
  description: 'List products (GET /products). Query via --props.',
})
export class ProductsCommand extends CommandRunner {
  constructor(
    private readonly api: KeyCrmService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ProductsOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.products(query);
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
