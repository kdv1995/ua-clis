import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HttpMethod, UkrposhtaService } from '../ukrposhta.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const ALLOWED_METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

/**
 * Generic escape hatch: call any eCom path with an arbitrary method and raw
 * JSON properties. For GET/DELETE the props become query params; for POST/PUT
 * they become the JSON body. Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: "Call any endpoint: call <method> <path> --props '{\"k\":\"v\"}'",
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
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

  @Option({ flags: '--props <json>', description: 'JSON object of body/query properties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
