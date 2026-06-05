import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, Query, parseJson } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

interface AveragePriceOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Average-price analytics (GET /dom/average_price, freemium). Parameters such
 * as state_id / city_id / realty_type / operation_type are supplied as a JSON
 * object via --props and forwarded as the query string.
 */
@Command({
  name: 'average-price',
  description: 'Average price analytics (GET /dom/average_price) with params from --props JSON.',
})
export class AveragePriceCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AveragePriceOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the average-price query parameters is required.');
    }
    const props = parseJson<Query>(options.props, '--props');
    const res = await this.api.averagePrice(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of /dom/average_price query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
