import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface PriceOptions {
  citySender?: string;
  cityRecipient?: string;
  weight?: number;
  cost?: number;
  serviceType?: string;
  cargoType?: string;
  seats?: number;
  raw?: boolean;
}

@Command({
  name: 'price',
  description: 'Calculate delivery price (InternetDocument/getDocumentPrice).',
})
export class PriceCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: PriceOptions): Promise<void> {
    if (!options.citySender || !options.cityRecipient) {
      throw new ConfigError('--city-sender and --city-recipient (city Refs) are required.');
    }
    if (options.weight === undefined || options.cost === undefined) {
      throw new ConfigError('--weight (kg) and --cost (UAH) are required.');
    }
    const res = await this.api.getDocumentPrice({
      citySender: options.citySender,
      cityRecipient: options.cityRecipient,
      weight: options.weight,
      cost: options.cost,
      serviceType: options.serviceType,
      cargoType: options.cargoType,
      seatsAmount: options.seats,
    });
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '--city-sender <ref>', description: 'Sender city Ref (UUID)' })
  parseCitySender(value: string): string {
    return value;
  }

  @Option({ flags: '--city-recipient <ref>', description: 'Recipient city Ref (UUID)' })
  parseCityRecipient(value: string): string {
    return value;
  }

  @Option({ flags: '-w, --weight <kg>', description: 'Cargo weight in kg' })
  parseWeight(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({ flags: '-c, --cost <uah>', description: 'Declared cost in UAH' })
  parseCost(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({
    flags: '--service-type <type>',
    description: 'WarehouseWarehouse | WarehouseDoors | DoorsWarehouse | DoorsDoors',
  })
  parseServiceType(value: string): string {
    return value;
  }

  @Option({ flags: '--cargo-type <type>', description: 'Parcel | Cargo | Documents | ...' })
  parseCargoType(value: string): string {
    return value;
  }

  @Option({ flags: '--seats <n>', description: 'Number of seats/places (default 1)' })
  parseSeats(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
