import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const VALID_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
type HttpMethod = (typeof VALID_METHODS)[number];

/**
 * Generic escape hatch: make an arbitrary authenticated request against the OLX
 * Partner API. The path is relative to the partner base URL; --props is the
 * JSON request body (used for POST/PUT/PATCH). Covers endpoints not exposed as
 * a typed command.
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [methodRaw, path] = params;
    if (!methodRaw || !path) {
      throw new ConfigError('Both <method> and <path> arguments are required.');
    }
    const method = methodRaw.toUpperCase() as HttpMethod;
    if (!VALID_METHODS.includes(method)) {
      throw new ConfigError(
        `Invalid HTTP method "${methodRaw}". Expected one of: ${VALID_METHODS.join(', ')}.`,
      );
    }
    const body = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : undefined;
    const res = await this.api.call(method, path, { body });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON request body for POST/PUT/PATCH' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
