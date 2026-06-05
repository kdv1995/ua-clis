import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface CategoriesOptions {
  raw?: boolean;
}

@Command({
  name: 'categories',
  description: 'List vehicle categories (GET /auto/categories).',
})
export class CategoriesCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CategoriesOptions): Promise<void> {
    const data = await this.api.getCategories();
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
