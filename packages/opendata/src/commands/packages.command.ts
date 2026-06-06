import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OpenDataService } from '../opendata.service';

interface PackagesOptions {
  raw?: boolean;
}

@Command({
  name: 'packages',
  description: 'List all dataset names on the portal (CKAN package_list).',
})
export class PackagesCommand extends CommandRunner {
  constructor(
    private readonly api: OpenDataService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: PackagesOptions): Promise<void> {
    const res = await this.api.packageList();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
