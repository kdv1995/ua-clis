import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface TendersOptions {
  offset?: string;
  limit?: number;
  raw?: boolean;
}

@Command({
  name: 'tenders',
  description: 'List a page of tenders (GET /tenders). Use --offset to page.',
})
export class TendersCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: TendersOptions): Promise<void> {
    const res = await this.api.getTenders({ offset: options.offset, limit: options.limit });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-o, --offset <cursor>', description: 'Opaque pagination cursor from next_page' })
  parseOffset(value: string): string {
    return value;
  }

  @Option({ flags: '-l, --limit <n>', description: 'Max results per page' })
  parseLimit(value: string): number {
    return Number.parseInt(value, 10);
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
