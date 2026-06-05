import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { LobbyXService } from '../lobbyx.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: GET any open feed under /wp-json/ by its path.
 * Covers partner feeds not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: "Call any open feed: call <path> --props '{\"k\":\"v\"}' (GET under /wp-json/)",
  arguments: '<path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: LobbyXService,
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
