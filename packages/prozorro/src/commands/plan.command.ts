import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface PlanOptions {
  raw?: boolean;
}

@Command({
  name: 'plan',
  description: 'Fetch a single procurement plan by id (GET /plans/{id}).',
  arguments: '<id>',
})
export class PlanCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: PlanOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A plan <id> argument is required.');
    }
    const res = await this.api.getPlan(id);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
