import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface VinOptions {
  props?: string;
  raw?: boolean;
}

/**
 * VIN/plate lookup (POST /auto/params/by/vin-code/). This is a read/lookup
 * endpoint (no state change), but the body is account-specific, so it is
 * supplied as a JSON object via --props, e.g.
 * --props '{"langId":4,"period":1,"params":{"omniId":"..."}}'.
 */
@Command({
  name: 'vin',
  description: 'VIN/plate lookup (POST /auto/params/by/vin-code/). Requires --props.',
})
export class VinCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VinOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the VIN lookup body is required.');
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    const data = await this.api.getByVin(body);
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
