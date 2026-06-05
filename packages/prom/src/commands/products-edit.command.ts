import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ProductsEditOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Edits live listings (POST /products/edit). This changes what buyers see, so
 * it is gated behind --confirm. The payload is the array of product objects
 * supplied as JSON via --props.
 */
@Command({
  name: 'products-edit',
  description: 'Edit products (POST /products/edit). Requires --confirm.',
})
export class ProductsEditCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ProductsEditOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the product array is required.');
    }
    const products = parseJson<unknown[]>(options.props, '--props');
    if (!Array.isArray(products)) {
      throw new ConfigError('--props must be a JSON array of product objects.');
    }
    if (!options.confirm) {
      throw new CliError(
        'products-edit updates live listings. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.editProducts(products);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON array of product objects to edit' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the listing write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
