import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface AdOptions {
  raw?: boolean;
}

@Command({
  name: 'ad',
  description: 'Get basic ad info (GET /auto/used/autos/{id}). Needs AUTORIA_USER_ID.',
  arguments: '<advertisementId>',
})
export class AdCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdOptions): Promise<void> {
    const [advertisementId] = params;
    if (!advertisementId) {
      throw new ConfigError('An <advertisementId> argument is required.');
    }
    const data = await this.api.getAd(advertisementId);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
