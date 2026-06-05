import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { InvoiceCreateParams, MonobankService } from '../monobank.service';

interface InvoiceCreateOptions {
  amount?: number;
  ccy?: number;
  reference?: string;
  destination?: string;
  props?: string;
  raw?: boolean;
}

/**
 * Creates a payment invoice (a checkout link). This itself does not move money —
 * the customer pays on the returned pageUrl — so it is NOT gated behind --confirm.
 * `amount` is in the minor unit (kopiykas), e.g. 4200 = 42.00 UAH.
 */
@Command({
  name: 'invoice-create',
  description: 'Create a payment invoice (POST /api/merchant/invoice/create).',
})
export class InvoiceCreateCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: InvoiceCreateOptions): Promise<void> {
    if (options.amount === undefined) {
      throw new ConfigError('--amount <kopiykas> is required (minor unit, e.g. 4200 = 42.00 UAH).');
    }
    const extra = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const merchantPaymInfo: Record<string, unknown> = {};
    if (options.reference !== undefined) {
      merchantPaymInfo.reference = options.reference;
    }
    if (options.destination !== undefined) {
      merchantPaymInfo.destination = options.destination;
    }
    const params: InvoiceCreateParams = {
      ...extra,
      amount: options.amount,
      ccy: options.ccy ?? 980,
    };
    if (Object.keys(merchantPaymInfo).length > 0) {
      params.merchantPaymInfo = {
        ...(extra.merchantPaymInfo as Record<string, unknown> | undefined),
        ...merchantPaymInfo,
      };
    }
    const res = await this.api.createInvoice(params);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-a, --amount <kopiykas>', description: 'Amount in the minor unit (kopiykas)' })
  parseAmount(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--ccy <code>', description: 'ISO 4217 currency code (default 980 = UAH)' })
  parseCcy(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--reference <ref>', description: 'Order reference (merchantPaymInfo.reference)' })
  parseReference(value: string): string {
    return value;
  }

  @Option({
    flags: '--destination <text>',
    description: 'Payment purpose text (merchantPaymInfo.destination)',
  })
  parseDestination(value: string): string {
    return value;
  }

  @Option({
    flags: '--props <json>',
    description: 'Extra JSON merged into the create body (redirectUrl, webHookUrl, validity, ...)',
  })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
