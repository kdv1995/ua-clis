import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface LogoutOptions {
  raw?: boolean;
}

@Command({
  name: 'logout',
  description: 'Invalidate the current session token (POST /sites/logout).',
})
export class LogoutCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: LogoutOptions): Promise<void> {
    const res = await this.api.logout();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
