import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { TabletkiService } from '../tabletki.service';

interface DeliveryServicesOptions {
  raw?: boolean;
}

@Command({
  name: 'delivery-services',
  description: 'List available delivery services (GET /api/Delivery/services).',
})
export class DeliveryServicesCommand extends CommandRunner {
  constructor(
    private readonly api: TabletkiService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DeliveryServicesOptions): Promise<void> {
    const res = await this.api.deliveryServices();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
