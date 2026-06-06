import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SatService, HttpMethod } from '../sat.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

/**
 * Generic escape hatch: call any SAT endpoint with a raw HTTP method, path, and
 * JSON props. For GET/DELETE the props become query params; for POST/PUT they
 * are sent as the JSON body. The apiKey credential is injected automatically
 * (query for GET/DELETE, body for POST/PUT). Covers endpoints not exposed as a
 * typed command.
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: SatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [rawMethod, path] = params;
    const method = (rawMethod ?? '').toUpperCase() as HttpMethod;
    if (!METHODS.includes(method)) {
      throw new ConfigError(`Unsupported method '${rawMethod}'. Use one of: ${METHODS.join(', ')}.`);
    }
    if (!path) {
      throw new ConfigError('A <path> argument is required (e.g. /clients/api/cities).');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const data = await this.api.call(method, path, props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON props (query for GET/DELETE, body for POST/PUT)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
