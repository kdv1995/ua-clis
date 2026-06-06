import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UnitalkService } from '../unitalk.service';

interface CallDirectOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Initiates a real outbound phone call (POST /phones/directCall). This places a
 * billable call, so it is gated behind --confirm. The body (phone numbers,
 * line/scenario ids, ...) is account-specific and supplied as raw JSON via --props.
 */
@Command({
  name: 'call-direct',
  description: 'Place a real outbound call (POST /phones/directCall). Requires --confirm.',
})
export class CallDirectCommand extends CommandRunner {
  constructor(
    private readonly api: UnitalkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CallDirectOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError(
        '--props <json> with the call body (phone numbers, line/scenario ids, ...) is required.',
      );
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'call-direct initiates a real, billable outbound call. ' +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.callDirect(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the directCall body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm placing a real outbound call' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
