import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { DpsService } from '../dps.service';

interface VatOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Look up the VAT-payer registry (реєстр платників ПДВ). Filter criteria
 * (e.g. EDRPOU/TIN) are supplied as a JSON object via --props.
 */
@Command({
  name: 'vat',
  description: 'Query the VAT-payer registry (pdv_act/list).',
})
export class VatCommand extends CommandRunner {
  constructor(
    private readonly api: DpsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VatOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.vat(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of register filter properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
