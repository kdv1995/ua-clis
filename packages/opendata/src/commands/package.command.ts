import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OpenDataService } from '../opendata.service';

interface PackageOptions {
  raw?: boolean;
}

@Command({
  name: 'package',
  description: 'Show full metadata for one dataset (CKAN package_show).',
  arguments: '<id>',
})
export class PackageCommand extends CommandRunner {
  constructor(
    private readonly api: OpenDataService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: PackageOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.packageShow(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
