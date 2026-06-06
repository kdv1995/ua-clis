import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SatService } from '../sat.service';

interface CalculateOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Calculate delivery cost (POST /clients/api/calculate). The parameter set is
 * account- and route-specific, so it is supplied as a JSON object via --props,
 * e.g. --props '{"cityFrom":"Київ","cityTo":"Львів","weight":2}'.
 */
@Command({
  name: 'calculate',
  description: 'Calculate delivery cost with parameters from --props JSON.',
})
export class CalculateCommand extends CommandRunner {
  constructor(
    private readonly api: SatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CalculateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the calculation parameters is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    const data = await this.api.calculate(props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of calculation parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
