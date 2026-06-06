import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RetenoService } from '../reteno.service';

interface ContactUpdateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates/updates a contact in the Reteno marketing platform
 * (POST /api/v1/contact). This writes into the platform, so it is gated behind
 * --confirm. The whole --props object is the request body.
 */
@Command({
  name: 'contact-update',
  description: 'Create/update a contact (POST /api/v1/contact). Requires --confirm.',
})
export class ContactUpdateCommand extends CommandRunner {
  constructor(
    private readonly api: RetenoService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ContactUpdateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props \'<json>\' is required (the contact fields).');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'contact-update writes a contact into the marketing platform. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.updateContact(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of contact fields (request body)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write into the marketing platform' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
