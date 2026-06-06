import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { CheckboxService } from '../checkbox.service';

interface ReportsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'reports',
  description: 'List/aggregate reports (GET /api/v1/reports). Optional --props for filters.',
})
export class ReportsCommand extends CommandRunner {
  constructor(
    private readonly api: CheckboxService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ReportsOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.reports(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query filters (from, to, ...)' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
