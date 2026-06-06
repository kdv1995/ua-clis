import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HttpMethod, MonobankPersonalService } from '../monobank-personal.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any monobank personal endpoint directly. For
 * GET/DELETE the --props object becomes the query string; otherwise it is the
 * JSON request body. Covers endpoints not exposed as a typed command. The
 * service validates the method and throws ConfigError on an unsupported one.
 */
@Command({
  name: 'call',
  description:
    'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\' (e.g. GET /personal/client-info)',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankPersonalService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [methodArg, path] = params;
    if (!methodArg || !path) {
      throw new ConfigError('<method> and <path> are required, e.g. call GET /personal/client-info');
    }
    const method = methodArg.toUpperCase() as HttpMethod;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(method, path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object: query for GET/DELETE, body otherwise' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
