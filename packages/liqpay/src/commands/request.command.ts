import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { LiqPayService } from '../liqpay.service';

interface RequestOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: perform any LiqPay server-server action with a raw JSON
 * params object. Covers actions not exposed as a typed command (hold, capture,
 * subscribe, unsubscribe, reports, etc.).
 *
 * WARNING: this is unguarded. Some actions (refund, hold_completion, capture,
 * mpi, p2pcredit, ...) move money. Pass only actions you intend to execute.
 */
@Command({
  name: 'request',
  description:
    "Call any LiqPay action: request <action> --props '{\"order_id\":\"x\"}' (unguarded; some actions move money)",
  arguments: '<action>',
})
export class RequestCommand extends CommandRunner {
  constructor(
    private readonly api: LiqPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: RequestOptions): Promise<void> {
    const [action] = params;
    if (!action) {
      throw new ConfigError('An <action> argument is required (e.g. status, refund, checkout).');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.request(action, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of LiqPay params for the action' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
