import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RozetkaService } from '../rozetka.service';

interface LoginOptions {
  raw?: boolean;
}

@Command({
  name: 'login',
  description: 'Log in with ROZETKA_USERNAME/ROZETKA_PASSWORD and print the access token.',
})
export class LoginCommand extends CommandRunner {
  constructor(
    private readonly api: RozetkaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: LoginOptions): Promise<void> {
    const accessToken = await this.api.login();
    this.out.print({ access_token: accessToken }, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
