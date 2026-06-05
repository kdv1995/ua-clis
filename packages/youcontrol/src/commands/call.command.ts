import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { YouControlService } from '../youcontrol.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any YouControl / YouScore endpoint with an
 * arbitrary HTTP method, path, and JSON params. Covers endpoints not exposed as
 * a typed command (the full path catalog is account-specific Swagger).
 */
@Command({
  name: 'call',
  description: "Call any endpoint: call <METHOD> <path> --props '{\"k\":\"v\"}'",
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: YouControlService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [method, path] = params;
    if (!method || !path) {
      throw new ConfigError('Both <method> and <path> arguments are required.');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.request(method, path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '--props <json>',
    description: 'JSON object of params (query for GET/DELETE, body otherwise)',
  })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
