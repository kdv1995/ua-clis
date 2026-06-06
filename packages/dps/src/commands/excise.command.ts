import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { DpsService } from '../dps.service';

interface ExciseOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Look up the excise-goods licence registry. Filter criteria
 * (e.g. EDRPOU) are supplied as a JSON object via --props.
 */
@Command({
  name: 'excise',
  description: 'Query the excise-goods licence registry (excise).',
})
export class ExciseCommand extends CommandRunner {
  constructor(
    private readonly api: DpsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ExciseOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.excise(props);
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
