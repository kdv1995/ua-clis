import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ProductGetOptions {
  raw?: boolean;
}

@Command({
  name: 'product-get',
  description: 'Get a single product by id (GET /products/{id}).',
  arguments: '<id>',
})
export class ProductGetCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ProductGetOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A product <id> argument is required.');
    }
    const res = await this.api.getProduct(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
