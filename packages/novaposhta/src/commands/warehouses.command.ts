import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface WarehousesOptions {
  cityRef?: string;
  cityName?: string;
  find?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'warehouses',
  description: 'List branches/warehouses for a city (Address/getWarehouses).',
})
export class WarehousesCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WarehousesOptions): Promise<void> {
    const res = await this.api.getWarehouses({
      cityRef: options.cityRef,
      cityName: options.cityName,
      find: options.find,
      limit: options.limit,
    });
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '--city-ref <ref>', description: 'City Ref (UUID) to filter by' })
  parseCityRef(value: string): string {
    return value;
  }

  @Option({ flags: '--city-name <name>', description: 'City name to filter by' })
  parseCityName(value: string): string {
    return value;
  }

  @Option({ flags: '-f, --find <query>', description: 'Filter warehouses by name/number' })
  parseFind(value: string): string {
    return value;
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results (default 50)' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
