import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface AveragePriceOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Average-price statistic (POST /auto/statistic-avarage-price/). Read-only
 * lookup; the body (categoryId/brandId/modelId/...) is supplied as JSON via
 * --props, e.g. --props '{"langId":4,"period":1,"params":{"categoryId":1,...}}'.
 */
@Command({
  name: 'average-price',
  description: 'Average price stat (POST /auto/statistic-avarage-price/). Requires --props.',
})
export class AveragePriceCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AveragePriceOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the average-price body is required.');
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    const data = await this.api.getAveragePrice(body);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON body, e.g. {"langId":4,"period":1,"params":{...}}' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
