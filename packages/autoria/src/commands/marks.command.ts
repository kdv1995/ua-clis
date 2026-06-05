import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface MarksOptions {
  raw?: boolean;
}

@Command({
  name: 'marks',
  description: 'List marks for a category (GET /auto/categories/{id}/marks).',
  arguments: '<categoryId>',
})
export class MarksCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: MarksOptions): Promise<void> {
    const [categoryId] = params;
    if (!categoryId) {
      throw new ConfigError('A <categoryId> argument is required.');
    }
    const data = await this.api.getMarks(categoryId);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
