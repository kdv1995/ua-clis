import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface CategoriesOptions {
  raw?: boolean;
}

@Command({
  name: 'categories',
  description: 'List the category tree for a store.',
  arguments: '<storeId>',
})
export class CategoriesCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CategoriesOptions): Promise<void> {
    const [storeId] = params;
    const res = await this.api.categories(storeId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
