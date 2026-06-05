import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface InfoOptions {
  raw?: boolean;
}

@Command({
  name: 'info',
  description: 'Get ad info by auto id (GET /auto/info?auto_id=...).',
  arguments: '<autoId>',
})
export class InfoCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: InfoOptions): Promise<void> {
    const [autoId] = params;
    if (!autoId) {
      throw new ConfigError('An <autoId> argument is required.');
    }
    const data = await this.api.getInfo(autoId);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
