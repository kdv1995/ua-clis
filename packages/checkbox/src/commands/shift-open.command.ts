import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, OutputService, parseJson } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface ShiftOpenOptions {
  props?: string;
  confirm?: boolean;
  raw?: boolean;
}

/**
 * Opens a fiscal shift (POST /api/v1/shifts). This is a real fiscal operation
 * registered with the tax authority, so it is gated behind --confirm. An
 * optional --props JSON body covers account-specific fields.
 */
@Command({
  name: 'shift-open',
  description: 'Open a fiscal shift (POST /api/v1/shifts). Requires --confirm.',
})
export class ShiftOpenCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ShiftOpenOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    if (!options.confirm) {
      throw new CliError(
        'shift-open registers a real fiscal shift. Re-run with --confirm to proceed.',
        3,
      );
    }
    const res = await this.api.openShift(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the open-shift body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '--confirm', description: 'Confirm the real fiscal shift-open operation' })
  parseConfirm(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
