import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface SigninOptions {
  raw?: boolean;
}

@Command({
  name: 'signin',
  description:
    'Sign in with CHECKBOX_LOGIN/CHECKBOX_PASSWORD (or CHECKBOX_PIN) and print the access token.',
})
export class SigninCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SigninOptions): Promise<void> {
    const accessToken = await this.api.signin();
    this.out.print({ access_token: accessToken }, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
