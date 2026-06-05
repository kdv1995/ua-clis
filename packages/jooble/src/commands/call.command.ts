import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { JoobleService } from '../jooble.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: POST an arbitrary JSON body to /api/{key}. Covers
 * request fields (ResultOnPage, radius, salary, ...) not exposed as a typed flag.
 */
@Command({
  name: 'call',
  description: 'POST an arbitrary JSON body to the search endpoint: call --props \'{"keywords":"dev"}\'',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: JoobleService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CallOptions): Promise<void> {
    const body = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.request(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object sent as the request body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
