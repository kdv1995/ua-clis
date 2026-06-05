import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface AgreementOptions {
  raw?: boolean;
}

@Command({
  name: 'agreement',
  description: 'Fetch a single framework agreement by id (GET /agreements/{id}).',
  arguments: '<id>',
})
export class AgreementCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AgreementOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An agreement <id> argument is required.');
    }
    const res = await this.api.getAgreement(id);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
