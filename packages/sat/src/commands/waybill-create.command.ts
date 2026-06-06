import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SatService } from '../sat.service';

interface WaybillCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real waybill (express shipment) and can incur charges, so it is
 * gated behind --confirm. The full payload is account-specific, so it is
 * supplied as a JSON object via --props.
 */
@Command({
  name: 'waybill-create',
  description: 'Create a waybill (chargeable write). Requires --confirm.',
})
export class WaybillCreateCommand extends CommandRunner {
  constructor(
    private readonly api: SatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WaybillCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the waybill payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'waybill-create makes a real shipment and may incur charges. Re-run with --confirm to proceed.',
        3,
      );
    }
    const data = await this.api.createWaybill(props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of waybill properties' })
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
