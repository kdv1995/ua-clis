import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface TenderOptions {
  raw?: boolean;
}

@Command({
  name: 'tender',
  description: 'Fetch a single tender by id (GET /tenders/{id}).',
  arguments: '<id>',
})
export class TenderCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: TenderOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A tender <id> argument is required.');
    }
    const res = await this.api.getTender(id);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
