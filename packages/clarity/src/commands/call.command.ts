import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { ClarityService } from '../clarity.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: perform an arbitrary read-only GET against any Clarity
 * path with raw JSON query params. The <METHOD> argument documents intent (the
 * Clarity method/method-family being hit); <path> is the relative URL path.
 */
@Command({
  name: 'call',
  description: "Raw GET against any path: call <METHOD> <path> --props '{\"k\":\"v\"}'",
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: ClarityService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [, path] = params;
    if (!path) {
      throw new ConfigError('A path is required: call <METHOD> <path>');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
