import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ShipmentCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real shipment (POST /shipments) and can incur charges, so it is
 * gated behind --confirm. The full payload is large and account-specific, so it
 * is supplied as a JSON object via --props.
 */
@Command({
  name: 'shipment-create',
  description: 'Create a shipment (POST /shipments). Chargeable; requires --confirm.',
})
export class ShipmentCreateCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ShipmentCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the shipment payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'shipment-create makes a real shipment and may incur charges. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createShipment(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the shipment payload' })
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
