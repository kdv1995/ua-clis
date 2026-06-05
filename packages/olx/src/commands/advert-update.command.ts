import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertUpdateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Updates an existing advert (PUT /adverts/{id}). This mutates a live listing,
 * so it is gated behind --confirm. The update payload is supplied as JSON.
 */
@Command({
  name: 'advert-update',
  description: 'Update an advert (PUT /adverts/{id}). Requires --confirm.',
  arguments: '<id>',
})
export class AdvertUpdateCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdvertUpdateOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An advert <id> argument is required.');
    }
    if (!options.props) {
      throw new ConfigError('--props <json> with the advert update payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        `advert-update modifies live advert ${id}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.updateAdvert(id, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the advert update payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
