import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface WalletPaymentOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Charges a saved card from a wallet (POST /api/merchant/wallet/payment). This
 * moves real money, so it is gated behind --confirm. The body (walletId, amount,
 * ccy, cardToken, ...) is account-specific and supplied as raw JSON via --props.
 */
@Command({
  name: 'wallet-payment',
  description: 'Charge a saved card (POST /api/merchant/wallet/payment). Requires --confirm.',
})
export class WalletPaymentCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WalletPaymentOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError(
        '--props <json> with the wallet payment body (walletId, amount, ccy, ...) is required.',
      );
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'wallet-payment charges a saved card and moves real money. ' +
          'Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.walletPayment(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the wallet payment body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the chargeable action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
