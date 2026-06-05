import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { PortmoneService } from '../portmone.service';

interface PaymentLinkOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Builds a payment-link form post (PAYEE_ID + caller params) without any
 * network call. Output is the redirect form description the browser submits.
 */
@Command({
  name: 'payment-link',
  description: 'Build a payment-link form post (no network): payment-link --props \'{"k":"v"}\'',
})
export class PaymentLinkCommand extends CommandRunner {
  constructor(
    private readonly api: PortmoneService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: PaymentLinkOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the payment fields is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    const link = this.api.paymentLink(props);
    this.out.print(link, { raw: options.raw });
  }

  @Option({
    flags: '--props <json>',
    description: 'JSON object of payment fields (amount, description, etc.)',
  })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
