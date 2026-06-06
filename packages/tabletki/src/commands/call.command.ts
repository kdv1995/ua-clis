import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { TabletkiService } from '../tabletki.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any path with any HTTP method and raw JSON
 * properties. GET/DELETE send properties as the query string; other methods
 * send them as a JSON body. Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <method> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: TabletkiService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [method, path] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(method, path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params (GET/DELETE) or body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
