import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { CareerjetService } from '../careerjet.service';

interface CallOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Generic escape hatch: GET any Careerjet path with raw JSON query properties.
 * Covers endpoints not exposed as a typed command.
 */
@Command({
  name: 'call',
  description: 'GET any path: call <path> --props \'{"k":"v"}\'',
  arguments: '<path>',
})
export class CallCommand extends CommandRunner {
  constructor(
    private readonly api: CareerjetService,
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

  @Option({ flags: '--props <json>', description: 'JSON object of query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
