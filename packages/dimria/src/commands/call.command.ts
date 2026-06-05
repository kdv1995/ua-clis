import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any DIM.RIA endpoint directly.
 * Usage: call <METHOD> <path> --props '{"k":"v"}'
 * For GET/DELETE the props are sent as query params; otherwise as a JSON body.
 * api_key is always injected by the service. Covers endpoints not exposed as a
 * typed command (e.g. /dom/price, additional dictionaries).
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [rawMethod, path] = params;
    if (!rawMethod || !path) {
      throw new ConfigError('Both <method> and <path> arguments are required.');
    }
    const method = rawMethod.toUpperCase() as HttpMethod;
    if (!METHODS.includes(method)) {
      throw new ConfigError(`Unsupported method "${rawMethod}". Use one of: ${METHODS.join(', ')}.`);
    }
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
