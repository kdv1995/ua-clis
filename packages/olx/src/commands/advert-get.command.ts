import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertGetOptions {
  raw?: boolean;
}

@Command({
  name: 'advert-get',
  description: 'Show a single advert (GET /adverts/{id}).',
  arguments: '<id>',
})
export class AdvertGetCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdvertGetOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An advert <id> argument is required.');
    }
    const res = await this.api.getAdvert(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
