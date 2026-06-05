import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

interface InfoOptions {
  raw?: boolean;
}

@Command({
  name: 'info',
  description: 'Fetch a single listing by id (GET /dom/info/{id}).',
  arguments: '<id>',
})
export class InfoCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InfoOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A listing <id> argument is required.');
    }
    const res = await this.api.getInfo(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
