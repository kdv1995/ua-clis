import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RetenoService } from '../reteno.service';

interface EventOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Sends a marketing event into the Reteno platform (POST /api/v3/event). This
 * writes into the platform, so it is gated behind --confirm. The whole --props
 * object is the event payload (request body).
 */
@Command({
  name: 'event',
  description: 'Send an event (POST /api/v3/event). Requires --confirm.',
})
export class EventCommand extends CommandRunner {
  constructor(
    private readonly api: RetenoService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: EventOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props \'<json>\' is required (the event payload).');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'event writes an event into the marketing platform. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.sendEvent(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the event payload (request body)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write into the marketing platform' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
