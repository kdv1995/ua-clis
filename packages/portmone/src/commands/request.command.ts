import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { PortmoneService } from '../portmone.service';

interface RequestOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: POST an arbitrary JSON payload to /gateway/. Covers any
 * gateway method not exposed as a typed command. NOTE: depending on the payload
 * this can trigger real payment operations, so use deliberately.
 */
@Command({
  name: 'request',
  description: 'Generic POST to /gateway/ with a raw JSON payload: request --props \'{"method":"..."}\'',
})
export class RequestCommand extends CommandRunner {
  constructor(
    private readonly api: PortmoneService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: RequestOptions): Promise<void> {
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
