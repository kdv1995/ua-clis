import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface AddressCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates an address record (POST /addresses). The payload is large and
 * account-specific, so it is supplied as a JSON object via --props. Gated
 * behind --confirm because it writes a new record.
 */
@Command({
  name: 'address-create',
  description: 'Create an address (POST /addresses). Requires --confirm.',
})
export class AddressCreateCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AddressCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the address payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'address-create writes a new address record. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createAddress(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the address payload' })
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
