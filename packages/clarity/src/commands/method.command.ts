import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { ClarityService } from '../clarity.service';

interface MethodOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic query-method call: invoke any documented Clarity method (e.g.
 * 'tender.ids', 'edr.info') with JSON params via --props.
 */
@Command({
  name: 'method',
  description: "Call any query method: method <name> --props '{\"k\":\"v\"}'",
  arguments: '<name>',
})
export class MethodCommand extends CommandRunner {
  constructor(
    private readonly api: ClarityService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: MethodOptions): Promise<void> {
    const [name] = params;
    if (!name) {
      throw new ConfigError('A method name is required: method <name>');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.method(name, props);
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
