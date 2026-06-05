import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface ModelsOptions {
  raw?: boolean;
}

@Command({
  name: 'models',
  description: 'List models for a mark (GET /auto/categories/{id}/marks/{markId}/models).',
  arguments: '<categoryId> <markId>',
})
export class ModelsCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ModelsOptions): Promise<void> {
    const [categoryId, markId] = params;
    if (!categoryId || !markId) {
      throw new ConfigError('Both <categoryId> and <markId> arguments are required.');
    }
    const data = await this.api.getModels(categoryId, markId);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
