import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

/**
 * Generic escape hatch: call any monobank merchant endpoint directly. For
 * GET/DELETE the --props object becomes the query string; otherwise it is the
 * JSON request body. Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description:
    'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\' (e.g. GET /api/merchant/details)',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [methodArg, path] = params;
    if (!methodArg || !path) {
      throw new ConfigError('<method> and <path> are required, e.g. call GET /api/merchant/details');
    }
    const method = methodArg.toUpperCase() as HttpMethod;
    if (!METHODS.includes(method)) {
      throw new ConfigError(`Unsupported HTTP method '${methodArg}'. Use one of: ${METHODS.join(', ')}.`);
    }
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
