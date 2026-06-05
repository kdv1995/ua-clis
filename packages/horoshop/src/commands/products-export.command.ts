import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface ProductsExportOptions {
  props?: string;
  raw?: boolean;
}

/** Export products (POST /api/export/products/). Read-only. */
@Command({
  name: 'products-export',
  description: 'Export products (POST /api/export/products/).',
})
export class ProductsExportCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ProductsExportOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.exportProducts(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of request filters/fields' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
