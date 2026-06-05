import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface WaybillDeleteOptions {
  confirm?: boolean;
  raw?: boolean;
}

@Command({
  name: 'waybill-delete',
  description: 'Delete waybills by Ref (InternetDocument/delete). Requires --confirm.',
  arguments: '<refs...>',
})
export class WaybillDeleteCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(refs: string[], options: WaybillDeleteOptions): Promise<void> {
    if (!options.confirm) {
      throw new CliError(
        `waybill-delete permanently removes ${refs.length} waybill(s). Re-run with --confirm to proceed.`,
        3,
      );
    }
    const res = await this.api.deleteWaybills(refs);
    this.out.print(res.data, { raw: options.raw });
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
