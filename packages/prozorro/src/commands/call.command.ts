import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson, type Query } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: issue an arbitrary read request against any path with a
 * raw JSON query object. Covers endpoints not exposed as a typed command.
 * Example: call GET /tenders --props '{"offset":"...","limit":"10"}'
 */
@Command({
  name: 'call',
  description: 'Call any read endpoint: call <METHOD> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [method, path] = params;
    if (!method || !path) {
      throw new ConfigError('Both <method> and <path> arguments are required.');
    }
    const query = options.props
      ? parseJson<Query>(options.props, '--props')
      : {};
    const res = await this.api.call(method, path, query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
