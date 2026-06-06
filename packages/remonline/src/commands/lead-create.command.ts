import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { RemOnlineService } from '../remonline.service';

interface LeadCreateOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Creates a real lead (POST /leads/) and may trigger downstream automations,
 * so it is gated behind --confirm. The payload is account-specific, so it is
 * supplied as a JSON object via --props.
 */
@Command({
  name: 'lead-create',
  description: 'Create a lead (POST /leads/). Requires --confirm.',
})
export class LeadCreateCommand extends CommandRunner {
  constructor(
    private readonly api: RemOnlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: LeadCreateOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the lead payload is required.');
    }
    const props = parseJson<Record<string, unknown>>(options.props, '--props');
    if (!options.confirm) {
      throw new CliError(
        'lead-create writes a real lead to RemOnline. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.createLead(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the lead payload' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the write action' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
