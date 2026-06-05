import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface SubscribeOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a subscription (POST /subscriptions). This is a chargeable write that
 * registers ongoing monitoring, so it is gated behind --confirm. The body is
 * account/endpoint-specific, so it is supplied as a JSON object via --props.
 */
@Command({
  name: 'subscribe',
  description: 'Create a subscription (POST /subscriptions). Requires --confirm.',
})
export class SubscribeCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SubscribeOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the subscription body is required.');
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'subscribe creates a billable subscription. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createSubscription(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the subscription body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the billable write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
