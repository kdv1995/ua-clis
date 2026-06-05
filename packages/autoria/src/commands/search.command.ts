import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, Query, parseJson } from '@ua-cli/core';
import { AutoRiaService } from '../auto-ria.service';

interface SearchOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Search ads (GET /auto/search). The RIA search parameter set is large and
 * documented per category, so the query is supplied as a JSON object via
 * --props, e.g. --props '{"category_id":1,"marka_id":79,"page":0}'.
 */
@Command({
  name: 'search',
  description: 'Search ads (GET /auto/search) with query from --props JSON.',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: AutoRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    const params = options.props
      ? parseJson<Query>(options.props, '--props')
      : {};
    const data = await this.api.search(params);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of search query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
