import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface MeOptions {
  raw?: boolean;
}

@Command({
  name: 'me',
  description: 'Show the authenticated OLX user (GET /users/me).',
})
export class MeCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: MeOptions): Promise<void> {
    const res = await this.api.getMe();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
