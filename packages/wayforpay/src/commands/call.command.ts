import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { WayForPayService } from '../way-for-pay.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: send any transactionType with raw JSON fields. The
 * --props object must contain a precomputed `merchantSignature` (apiVersion,
 * transactionType and merchantAccount are added automatically). Covers
 * transaction types not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'Send any transactionType: call <transactionType> --props \'{"merchantSignature":"..."}\'',
  arguments: '<transactionType>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: WayForPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CallOptions): Promise<void> {
    const [transactionType] = params;
    if (!transactionType) {
      throw new ConfigError('<transactionType> argument is required.');
    }
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.request(transactionType, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of request fields (incl. merchantSignature)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
