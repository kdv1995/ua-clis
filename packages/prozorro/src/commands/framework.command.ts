import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface FrameworkOptions {
  raw?: boolean;
}

@Command({
  name: 'framework',
  description: 'Fetch a single framework by id (GET /frameworks/{id}).',
  arguments: '<id>',
})
export class FrameworkCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: FrameworkOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A framework <id> argument is required.');
    }
    const res = await this.api.getFramework(id);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
