import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertStatsOptions {
  raw?: boolean;
}

@Command({
  name: 'advert-stats',
  description: 'Show statistics for an advert (GET /adverts/{id}/statistics).',
  arguments: '<id>',
})
export class AdvertStatsCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdvertStatsOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An advert <id> argument is required.');
    }
    const res = await this.api.getAdvertStatistics(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
