import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { DeliveryService } from '../delivery.service';

interface CalculateOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'calculate',
  description: 'Calculate delivery cost (PostReceiptCalculate). Public.',
})
export class CalculateCommand extends CommandRunner {
  constructor(
    private readonly api: DeliveryService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CalculateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the calculation payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    const res = await this.api.calculate(props);
    this.out.print(res, { raw: options.raw });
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
