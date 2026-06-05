import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface WaybillCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real shipment (express waybill) and can incur charges, so it is
 * gated behind --confirm. The full InternetDocument/save payload is large and
 * account-specific, so it is supplied as a JSON object via --props.
 */
@Command({
  name: 'waybill-create',
  description: 'Create a waybill (InternetDocument/save). Requires --confirm.',
})
export class WaybillCreateCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WaybillCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the InternetDocument/save payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'waybill-create makes a real shipment and may incur charges. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createWaybill(props);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of InternetDocument/save properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the chargeable write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
