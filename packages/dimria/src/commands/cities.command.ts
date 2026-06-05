import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

interface CitiesOptions {
  raw?: boolean;
}

@Command({
  name: 'cities',
  description: 'List cities for a state (GET /dom/cities/{stateId}).',
  arguments: '<stateId>',
})
export class CitiesCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CitiesOptions): Promise<void> {
    const [stateId] = params;
    if (!stateId) {
      throw new ConfigError('A <stateId> argument is required (see the `states` command).');
    }
    const res = await this.api.getCities(stateId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
