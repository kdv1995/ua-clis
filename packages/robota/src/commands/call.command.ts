import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RobotaService, type HttpMethod } from '../robota.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const ALLOWED_METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

/**
 * Generic escape hatch: call any Robota.ua endpoint by method + path with raw
 * JSON properties. Props route to the query string for GET/DELETE and to the
 * body otherwise. Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <method> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [rawMethod, path] = params;
    const method = (rawMethod ?? '').toUpperCase() as HttpMethod;
    if (!ALLOWED_METHODS.includes(method)) {
      throw new ConfigError(
        `Unsupported method "${rawMethod}". Use one of: ${ALLOWED_METHODS.join(', ')}.`,
      );
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(method, path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params or body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
