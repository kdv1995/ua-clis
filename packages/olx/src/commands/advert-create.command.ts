import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a new advert (POST /adverts). Publishing a listing is a real write
 * that can consume paid posting slots, so it is gated behind --confirm. The
 * advert payload is account/category-specific, so it is supplied as JSON.
 */
@Command({
  name: 'advert-create',
  description: 'Create an advert (POST /adverts). Requires --confirm.',
})
export class AdvertCreateCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AdvertCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the advert payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'advert-create publishes a real listing and may consume paid slots. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createAdvert(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the advert payload' })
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
