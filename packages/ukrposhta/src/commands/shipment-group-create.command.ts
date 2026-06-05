import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ShipmentGroupCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a shipment group (POST /shipment-groups). Payload supplied as JSON
 * via --props. Gated behind --confirm because it writes a new record.
 */
@Command({
  name: 'shipment-group-create',
  description: 'Create a shipment group (POST /shipment-groups). Requires --confirm.',
})
export class ShipmentGroupCreateCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ShipmentGroupCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the shipment-group payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'shipment-group-create writes a new shipment group. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createShipmentGroup(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the shipment-group payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
