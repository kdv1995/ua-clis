import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { RingostatService } from '../ringostat.service';

interface CallsOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Export the call log (POST /calls/list). The report window and filters
 * (date_from, date_to, ...) are account-specific, so they are supplied as a
 * JSON object via --props.
 */
@Command({
  name: 'calls',
  description: 'Export the call log (calls/list). Pass filters via --props \'{"date_from":"..."}\'.',
})
export class CallsCommand extends CommandRunner {
  constructor(
    private readonly api: RingostatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CallsOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.calls(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of calls/list filters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
