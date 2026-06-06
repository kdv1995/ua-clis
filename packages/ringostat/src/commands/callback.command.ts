import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RingostatService } from '../ringostat.service';

interface CallbackOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Initiate a callback / connect-two-numbers call. This places a real phone call
 * and can incur charges, so it is gated behind --confirm. The payload (the two
 * numbers and any account-specific fields) is supplied as JSON via --props.
 */
@Command({
  name: 'callback',
  description: 'Initiate a callback (connect two numbers). Requires --confirm.',
})
export class CallbackCommand extends CommandRunner {
  constructor(
    private readonly api: RingostatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CallbackOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the callback payload (numbers) is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'callback initiates a real phone call and may incur charges. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.callback(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of callback properties (numbers)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the call-initiating write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
