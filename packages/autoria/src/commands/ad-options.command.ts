import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface AdOptionsOptions {
  raw?: boolean;
}

@Command({
  name: 'ad-options',
  description: 'Get ad options (GET /auto/used/autos/{id}/options). Needs AUTORIA_USER_ID.',
  arguments: '<advertisementId>',
})
export class AdOptionsCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdOptionsOptions): Promise<void> {
    const [advertisementId] = params;
    if (!advertisementId) {
      throw new ConfigError('An <advertisementId> argument is required.');
    }
    const data = await this.api.getAdOptions(advertisementId);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
