import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NovaPoshtaService } from '../nova-poshta.service';

interface WaybillListOptions {
  from?: string;
  to?: string;
  page?: number;
  full?: boolean;
  raw?: boolean;
}

@Command({
  name: 'waybill-list',
  description: 'List created waybills (InternetDocument/getDocumentList).',
})
export class WaybillListCommand extends CommandRunner {
  constructor(
    private readonly api: NovaPoshtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WaybillListOptions): Promise<void> {
    const res = await this.api.getDocumentList({
      dateTimeFrom: options.from,
      dateTimeTo: options.to,
      page: options.page,
      getFullList: options.full,
    });
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '--from <dd.mm.yyyy>', description: 'Start date filter' })
  parseFrom(value: string): string {
    return value;
  }

  @Option({ flags: '--to <dd.mm.yyyy>', description: 'End date filter' })
  parseTo(value: string): string {
    return value;
  }

  @Option({ flags: '-p, --page <n>', description: 'Page number (default 1)' })
  parsePage(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '--full', description: 'Return the full list (ignore paging)' })
  parseFull(): boolean {
    return true;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
