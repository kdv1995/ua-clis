import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { ZakazService } from '../zakaz.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: GET any path on the stores API, forwarding optional
 * props as query parameters. Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: "Call any path: call <path> --props '{\"k\":\"v\"}' (GET, props as query)",
  arguments: '<path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: ZakazService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [path] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(path, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object forwarded as query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
