import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OpenDataService } from '../opendata.service';

interface ResourceOptions {
  raw?: boolean;
}

@Command({
  name: 'resource',
  description: 'Show metadata for one resource/file (CKAN resource_show).',
  arguments: '<id>',
})
export class ResourceCommand extends CommandRunner {
  constructor(
    private readonly api: OpenDataService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ResourceOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.resourceShow(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
