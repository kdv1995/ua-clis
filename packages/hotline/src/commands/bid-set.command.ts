import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HotlineService } from '../hotline.service';

interface BidSetOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sets merchant bids (POST /bids/). This changes live auction bids and affects
 * spend, so it is gated behind --confirm. The payload is account-specific, so
 * it is supplied as a JSON object via --props.
 */
@Command({
  name: 'bid-set',
  description: 'Set bids (POST /bids/). Requires --confirm.',
})
export class BidSetCommand extends CommandRunner {
  constructor(
    private readonly api: HotlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: BidSetOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the bid payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'bid-set changes live auction bids and affects spend. Re-run with --confirm to proceed.',
        3,
      );
    }
    const data = await this.api.setBid(props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the bid payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the bid write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
