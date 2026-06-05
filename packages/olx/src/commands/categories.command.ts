import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface CategoriesOptions {
  raw?: boolean;
}

@Command({
  name: 'categories',
  description: 'List OLX categories (GET /categories).',
})
export class CategoriesCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CategoriesOptions): Promise<void> {
    const res = await this.api.getCategories();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
