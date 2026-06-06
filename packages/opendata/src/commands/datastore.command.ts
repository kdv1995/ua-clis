import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { OpenDataService } from '../opendata.service';

interface DatastoreOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'datastore',
  description:
    "Query a datastore resource's rows: datastore <resourceId> --props '{\"limit\":5}'",
  arguments: '<resourceId>',
})
export class DatastoreCommand extends CommandRunner {
  constructor(
    private readonly api: OpenDataService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: DatastoreOptions): Promise<void> {
    const [resourceId] = params;
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.datastoreSearch(resourceId, props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of extra query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
