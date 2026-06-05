import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface ShipmentGetOptions {
  raw?: boolean;
}

@Command({
  name: 'shipment-get',
  description: 'Get a shipment by uuid (GET /shipments/{shipmentUuid}).',
  arguments: '<shipmentUuid>',
})
export class ShipmentGetCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ShipmentGetOptions): Promise<void> {
    const [shipmentUuid] = params;
    if (!shipmentUuid) {
      throw new ConfigError('A <shipmentUuid> argument is required.');
    }
    const res = await this.api.getShipment(shipmentUuid);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
