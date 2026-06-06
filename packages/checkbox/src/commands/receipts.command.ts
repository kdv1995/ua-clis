import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface ReceiptsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'receipts',
  description: 'List receipts (GET /api/v1/receipts). Optional --props for filters/pagination.',
})
export class ReceiptsCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ReceiptsOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.receipts(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query filters (limit, offset, ...)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
