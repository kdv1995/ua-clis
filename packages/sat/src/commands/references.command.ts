import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson, type Query } from '@ua-cli/core';
import { SatService } from '../sat.service';

interface ReferencesOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Fetch SAT reference data (cities/branches). The exact filter set is
 * documented per method on the SAT portal, so any query is supplied as a JSON
 * object via --props, e.g. --props '{"region":"Київська"}'.
 */
@Command({
  name: 'references',
  description: 'Fetch reference data (cities/branches) with optional --props JSON filters.',
})
export class ReferencesCommand extends CommandRunner {
  constructor(
    private readonly api: SatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ReferencesOptions): Promise<void> {
    const props = options.props ? parseJson<Query>(options.props, '--props') : {};
    const data = await this.api.references(props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query filters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
