import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface CallOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Generic escape hatch: POST to /api/<path>/ with the auth token injected into
 * the JSON body. Covers endpoints not exposed as a typed command. Because an
 * arbitrary path may mutate store data, this is gated behind --confirm.
 */
@Command({
  name: 'call',
  description: 'POST to any endpoint: call <path> --props \'{"k":"v"}\' --confirm',
  arguments: '<path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [rawPath] = params;
    if (!rawPath) {
      throw new ConfigError('A <path> argument is required, e.g. `call orders/get`.');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    if (!options.confirm) {
      throw new CliError(
        'call sends an arbitrary request that may modify store data. Re-run with --confirm to proceed.',
        3,
      );
    }
    // Normalize to a trailing-slash, prefix-relative path (HttpClient prepends /api).
    const path = `${rawPath.replace(/^\/+|\/+$/g, '')}/`;
    const res = await this.api.call(path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object merged into the request body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the arbitrary request' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
