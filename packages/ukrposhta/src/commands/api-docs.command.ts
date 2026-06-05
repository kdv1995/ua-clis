import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ApiDocsOptions {
  raw?: boolean;
}

@Command({
  name: 'api-docs',
  description: 'Get the Swagger JSON spec (GET /api-docs).',
})
export class ApiDocsCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ApiDocsOptions): Promise<void> {
    const res = await this.api.getApiDocs();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
