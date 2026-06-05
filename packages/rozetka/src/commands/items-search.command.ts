import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface ItemsSearchOptions {
  page?: number;
  active?: number;
  sort?: string;
  name?: string;
  text?: string;
  catalog?: string;
  priceFrom?: number;
  priceTo?: number;
  raw?: boolean;
}

@Command({
  name: 'items-search',
  description: 'Search the item catalogue (GET /items/search) with optional filters.',
})
export class ItemsSearchCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ItemsSearchOptions): Promise<void> {
    const res = await this.api.searchItems({
      page: options.page,
      itemActive: options.active,
      sort: options.sort,
      productName: options.name,
      findByText: options.text,
      catalogId: options.catalog,
      priceFrom: options.priceFrom,
      priceTo: options.priceTo,
    });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-p, --page <n>', description: 'Page number' })
  parsePage(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-a, --active <0|1>', description: 'Filter by item_active flag' })
  parseActive(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-s, --sort <field>', description: 'Sort field' })
  parseSort(value: string): string {
    return value;
  }

  @Option({ flags: '-n, --name <name>', description: 'Filter by product_name' })
  parseName(value: string): string {
    return value;
  }

  @Option({ flags: '-t, --text <query>', description: 'Free-text search (find_by_text)' })
  parseText(value: string): string {
    return value;
  }

  @Option({ flags: '-c, --catalog <id>', description: 'Filter by catalog_id' })
  parseCatalog(value: string): string {
    return value;
  }

  @Option({ flags: '--price-from <n>', description: 'Minimum price (priceFrom)' })
  parsePriceFrom(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({ flags: '--price-to <n>', description: 'Maximum price (priceTo)' })
  parsePriceTo(value: string): number {
    return Number.parseFloat(value);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
