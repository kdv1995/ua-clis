import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface CategoryAttributesOptions {
  raw?: boolean;
}

@Command({
  name: 'category-attributes',
  description: 'List attributes for a category (GET /categories/{id}/attributes).',
  arguments: '<id>',
})
export class CategoryAttributesCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CategoryAttributesOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A category <id> argument is required.');
    }
    const res = await this.api.getCategoryAttributes(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
