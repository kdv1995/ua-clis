import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface GroupsListOptions {
  raw?: boolean;
}

@Command({
  name: 'groups-list',
  description: 'List product groups (GET /groups/list).',
})
export class GroupsListCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: GroupsListOptions): Promise<void> {
    const res = await this.api.listGroups();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
