import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ShipmentGroupCountOptions {
  raw?: boolean;
}

@Command({
  name: 'shipment-group-count',
  description:
    'Count shipments in a group (GET /shipment-groups/{uuid}/shipments-count?token=). Uses UKRPOSHTA_TOKEN.',
  arguments: '<shipmentGroupUuid>',
})
export class ShipmentGroupCountCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ShipmentGroupCountOptions): Promise<void> {
    const [shipmentGroupUuid] = params;
    if (!shipmentGroupUuid) {
      throw new ConfigError('A <shipmentGroupUuid> argument is required.');
    }
    const res = await this.api.getShipmentGroupCount(shipmentGroupUuid);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
