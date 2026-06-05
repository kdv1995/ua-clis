import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ProductByExternalOptions {
  raw?: boolean;
}

@Command({
  name: 'product-by-external',
  description: 'Get a product by external (seller) id (GET /products/by_external_id/{id}).',
  arguments: '<id>',
})
export class ProductByExternalCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ProductByExternalOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An external <id> argument is required.');
    }
    const res = await this.api.getProductByExternalId(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
