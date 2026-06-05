import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { PortmoneService } from '../portmone.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Alias of `request`: a generic POST of a raw JSON payload to /gateway/, kept as
 * a separate command so `call --props '...'` works like the other CLIs.
 * NOTE: depending on the payload this can trigger real payment operations.
 */
@Command({
  name: 'call',
  description: 'Alias of `request`: generic POST to /gateway/ with raw JSON: call --props \'{"method":"..."}\'',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: PortmoneService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CallOptions): Promise<void> {
    const payload = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.request(payload);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object payload posted to /gateway/' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
