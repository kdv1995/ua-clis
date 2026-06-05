import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { TalentUaService, type TalentUaMethod } from '../talentua.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

const ALLOWED_METHODS: readonly TalentUaMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

/**
 * Generic escape hatch and the RELIABLE surface until Talent.UA's endpoints are
 * confirmed: call any path with any method. GET/DELETE send `--props` as query;
 * POST/PUT send it as a JSON body.
 */
@Command({
  name: 'call',
  description:
    "Call any endpoint: call <method> <path> --props '{\"k\":\"v\"}' (method: GET|POST|PUT|DELETE)",
  arguments: '<method> <path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: TalentUaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [rawMethod, path] = params;
    const method = (rawMethod ?? '').toUpperCase() as TalentUaMethod;
    if (!ALLOWED_METHODS.includes(method)) {
      throw new ConfigError(
        `Invalid HTTP method "${rawMethod}". Use one of ${ALLOWED_METHODS.join(', ')}.`,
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
