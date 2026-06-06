import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { DpsService } from '../dps.service';

interface NonProfitOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Look up the non-profit organisations registry. Filter criteria
 * (e.g. EDRPOU) are supplied as a JSON object via --props.
 */
@Command({
  name: 'non-profit',
  description: 'Query the non-profit organisations registry (non-profit).',
})
export class NonProfitCommand extends CommandRunner {
  constructor(
    private readonly api: DpsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: NonProfitOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.nonProfit(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of register filter properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
