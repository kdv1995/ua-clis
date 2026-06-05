import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { OlxService, AdvertCommand as AdvertCommandValue } from '../olx.service';

interface AdvertCommandOptions {
  confirm?: boolean;
  raw?: boolean;
}

const VALID_COMMANDS: readonly AdvertCommandValue[] = ['activate', 'deactivate', 'finish'];

/**
 * Changes an advert's status (POST /adverts/{id}/commands). A status change is
 * a meaningful state mutation, so it is gated behind --confirm.
 */
@Command({
  name: 'advert-command',
  description:
    'Change advert status: advert-command <id> <activate|deactivate|finish>. Requires --confirm.',
  arguments: '<id> <command>',
})
export class AdvertCommandCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdvertCommandOptions): Promise<void> {
    const [id, command] = params;
    if (!id || !command) {
      throw new ConfigError('Both <id> and <command> arguments are required.');
    }
    if (!VALID_COMMANDS.includes(command as AdvertCommandValue)) {
      throw new ConfigError(
        `Invalid command "${command}". Expected one of: ${VALID_COMMANDS.join(', ')}.`,
      );
    }
    if (!options.confirm) {
      throw new CliError(
        `advert-command "${command}" changes the status of advert ${id}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.advertCommand(id, command as AdvertCommandValue);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--confirm', description: 'Confirm the status-change action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
