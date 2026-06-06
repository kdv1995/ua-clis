import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService, parseJson } from '@ua-cli/core';
import { UnitalkService } from '../unitalk.service';

interface AnalyticsOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Creates a call-analytics report (POST /calls/analytics/create). Read-only
 * reporting, so it is NOT gated behind --confirm. Filters (date range, line
 * ids, grouping, ...) are supplied as raw JSON via --props.
 */
@Command({
  name: 'analytics',
  description: 'Create a call-analytics report (POST /calls/analytics/create).',
})
export class AnalyticsCommand extends CommandRunner {
  constructor(
    private readonly api: UnitalkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AnalyticsOptions): Promise<void> {
    if (!options.props) {
      throw new ConfigError('--props <json> with the analytics filters is required.');
    }
    const body = parseJson<Record<string, unknown>>(options.props, '--props');
    const res = await this.api.analytics(body);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of the analytics request body' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
