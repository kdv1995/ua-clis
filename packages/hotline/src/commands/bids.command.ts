import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson, type Query } from '@ua-cli/core';
import { HotlineService } from '../hotline.service';

interface BidsOptions {
  props?: string;
  raw?: boolean;
}

/**
 * List current bids (GET /bids/). Optional query params (filters, paging) are
 * supplied as a JSON object via --props, e.g. --props '{"page":1}'.
 */
@Command({
  name: 'bids',
  description: 'List current bids (GET /bids/) with optional query from --props JSON.',
})
export class BidsCommand extends CommandRunner {
  constructor(
    private readonly api: HotlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: BidsOptions): Promise<void> {
    const props = options.props ? parseJson<Query>(options.props, '--props') : {};
    const data = await this.api.bids(props);
    this.out.print(data, { raw: options.raw });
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
