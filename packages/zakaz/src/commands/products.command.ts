import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface ProductsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'products',
  description:
    "List products for a store: products <storeId> --props '{\"category\":\"...\",\"page\":1}'",
  arguments: '<storeId>',
})
export class ProductsCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ProductsOptions): Promise<void> {
    const [storeId] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.products(storeId, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--props <json>',
    description: 'JSON object forwarded as query parameters (e.g. category, page)',
  })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
