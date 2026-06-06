import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { SerpstatService } from '../serpstat.service';

interface MethodOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any Serpstat JSON-RPC method with raw JSON
 * params. Covers methods not exposed as a typed command.
 */
@Command({
  name: 'method',
  description:
    "Call any JSON-RPC method: method <rpcMethod> --props '{\"k\":\"v\"}'",
  arguments: '<rpcMethod>',
})
export class MethodCommand extends CommandRunner {
  constructor(
    private readonly api: SerpstatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: MethodOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.rpc(params[0], props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of RPC params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
