import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: call any Nova Poshta model/method with raw JSON
 * properties. Covers methods not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'Call any model/method: call <Model> <method> --props \'{"k":"v"}\'',
  arguments: '<model> <method>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [model, method] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.call(model, method, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of methodProperties' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
