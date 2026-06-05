import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface ProductsImportOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Import/update products (POST /api/import/products/). This creates or updates
 * catalog records, so it is gated behind --confirm. The payload (e.g.
 * { products: [...] }) is supplied as a JSON object via --props.
 */
@Command({
  name: 'products-import',
  description: 'Import/update products (POST /api/import/products/). Requires --confirm.',
})
export class ProductsImportCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ProductsImportOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the import/products payload (e.g. {"products":[...]}) is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'products-import creates/updates catalog records. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.importProducts(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the import/products payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
