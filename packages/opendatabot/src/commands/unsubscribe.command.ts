import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface UnsubscribeOptions {
  confirm?: boolean;
  raw?: boolean;
}

@Command({
  name: 'unsubscribe',
  description: 'Delete a subscription by id (DELETE /subscriptions/{id}). Requires --confirm.',
  arguments: '<id>',
})
export class UnsubscribeCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: UnsubscribeOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A subscription <id> argument is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        `unsubscribe permanently removes subscription ${id}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.deleteSubscription(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--confirm', description: 'Confirm the destructive write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
