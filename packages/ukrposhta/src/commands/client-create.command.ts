import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ClientCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a client / counterparty record (POST /clients). Payload supplied as
 * JSON via --props. Gated behind --confirm because it writes a new record.
 */
@Command({
  name: 'client-create',
  description: 'Create a client (POST /clients). Requires --confirm.',
})
export class ClientCreateCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ClientCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the client payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'client-create writes a new client record. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createClient(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the client payload' })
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
