import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { LiqPayService } from '../liqpay.service';

interface CheckoutOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Offline helper: build the hosted-checkout redirect for a params object.
 * Prints { data, signature, url }; redirect the customer to `url`. No network.
 */
@Command({
  name: 'checkout',
  description:
    "Build a checkout URL: checkout --props '{\"amount\":1,\"currency\":\"UAH\",\"order_id\":\"x\",\"description\":\"...\"}'",
})
export class CheckoutCommand extends CommandRunner {
  constructor(
    private readonly api: LiqPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CheckoutOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the checkout params is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    const res = this.api.checkoutUrl(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of checkout params (amount, currency, order_id, ...)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
