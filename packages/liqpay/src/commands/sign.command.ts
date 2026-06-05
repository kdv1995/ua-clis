import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { LiqPayService } from '../liqpay.service';

interface SignOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Offline helper: serialize + sign an arbitrary params object and print the
 * { data, signature } pair. No network. Useful for building forms/webhooks
 * yourself or for verifying the signature algorithm.
 */
@Command({
  name: 'sign',
  description: "Sign a params object offline: sign --props '{\"action\":\"pay\",...}' -> { data, signature }",
})
export class SignCommand extends CommandRunner {
  constructor(
    private readonly api: LiqPayService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SignOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the params to sign is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    const res = this.api.sign(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of params to sign' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
