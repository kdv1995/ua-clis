import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface ShiftsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'shifts',
  description: 'List shifts (GET /api/v1/shifts). Optional --props for filters/pagination.',
})
export class ShiftsCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ShiftsOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.shifts(props);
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
