import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface LoginOptions {
  raw?: boolean;
}

/**
 * Log in with HOROSHOP_LOGIN/HOROSHOP_PASSWORD and print the issued token.
 * Read-only with respect to store data, so no --confirm guard.
 */
@Command({
  name: 'login',
  description: 'Log in (POST /api/auth/) and print the issued token.',
})
export class LoginCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: LoginOptions): Promise<void> {
    const token = await this.api.login();
    this.out.print({ token }, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
