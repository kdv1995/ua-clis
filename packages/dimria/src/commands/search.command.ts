import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, Query, parseJson } from '@ua-cli/core';
import { DimRiaService } from '../dim-ria.service';

interface SearchOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Search listings (GET /dom/search). The DIM.RIA search surface has many
 * parameters (category, realty_type, operation_type, state_id, price ranges,
 * page, etc.), so they are supplied as a JSON object via --props and forwarded
 * verbatim as the query string.
 */
@Command({
  name: 'search',
  description: 'Search listings (GET /dom/search) with query params from --props JSON.',
})
export class SearchCommand extends CommandRunner {
  constructor(
    private readonly api: DimRiaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SearchOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the search query parameters is required.');
    }
    const props = parseJson<Query>(options.props, '--props');
    const res = await this.api.search(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of /dom/search query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
