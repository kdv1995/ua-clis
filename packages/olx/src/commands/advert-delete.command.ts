import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { OlxService } from '../olx.service';

interface AdvertDeleteOptions {
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Deletes an advert (DELETE /adverts/{id}). Destructive, so it is gated behind
 * --confirm.
 */
@Command({
  name: 'advert-delete',
  description: 'Delete an advert (DELETE /adverts/{id}). Requires --confirm.',
  arguments: '<id>',
})
export class AdvertDeleteCommand extends CommandRunner {
  constructor(
    private readonly api: OlxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AdvertDeleteOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('An advert <id> argument is required.');
    }
    if (!options.confirm) {
      throw new CliError(
        `advert-delete permanently removes advert ${id}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.deleteAdvert(id);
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
