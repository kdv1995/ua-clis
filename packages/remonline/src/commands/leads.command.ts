import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { RemOnlineService } from '../remonline.service';

interface LeadsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'leads',
  description: 'List leads (GET /leads/). Query via --props.',
})
export class LeadsCommand extends CommandRunner {
  constructor(
    private readonly api: RemOnlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: LeadsOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.leads(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params (page, ...)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
