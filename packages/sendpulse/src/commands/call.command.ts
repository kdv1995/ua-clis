import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
type HttpMethod = (typeof METHODS)[number];

/**
 * Generic escape hatch: perform any authenticated request against an arbitrary
 * endpoint with raw JSON props. The token is resolved/applied automatically.
 * --props is the query for GET/DELETE and the JSON body otherwise. Covers
 * endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'Call any endpoint: call <METHOD> <path> --props \'{"k":"v"}\'',
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: SendpulseService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [methodRaw, path] = params;
    const method = methodRaw?.toUpperCase() as HttpMethod;
    if (!METHODS.includes(method)) {
      throw new ConfigError(
        `Unsupported method "${methodRaw}". Use one of: ${METHODS.join(', ')}.`,
      );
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
