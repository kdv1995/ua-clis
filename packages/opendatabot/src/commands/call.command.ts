import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, Query, parseJson } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Generic escape hatch: call any Opendatabot endpoint with an arbitrary method,
 * path, and raw JSON. For GET/DELETE the parsed --props become the query string;
 * for POST/PUT/PATCH they become the request body. The apiKey is auto-injected.
 */
@Command({
  name: 'call',
  description: "Call any endpoint: call <METHOD> <path> --props '{\"k\":\"v\"}'",
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [methodArg, path] = params;
    if (!methodArg || !path) {
      throw new ConfigError('Both <method> and <path> arguments are required.');
    }
    const method = methodArg.toUpperCase();
    if (!METHODS.has(method)) {
      throw new ConfigError(
        `Unsupported HTTP method "${methodArg}". Use one of: GET, POST, PUT, PATCH, DELETE.`,
      );
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const usesBody = method === 'POST' || method === 'PUT' || method === 'PATCH';
    const query: Query = usesBody ? {} : (props as Query);
    const body = usesBody ? props : undefined;
    const res = await this.api.request(
      method as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
      path,
      query,
      body,
    );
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
