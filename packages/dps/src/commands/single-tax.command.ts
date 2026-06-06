import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson, type Query } from '@ua-cli/core';
import { DpsService } from '../dps.service';

interface SingleTaxOptions {
  props?: string;
  raw?: boolean;
}

/**
 * Export the single-tax payers registry (реєстр платників єдиного податку).
 * This is an open GET endpoint; optional query parameters are supplied as a
 * JSON object via --props.
 */
@Command({
  name: 'single-tax',
  description: 'Export the single-tax payers registry (export/reestr_edpod).',
})
export class SingleTaxCommand extends CommandRunner {
  constructor(
    private readonly api: DpsService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SingleTaxOptions): Promise<void> {
    const props = options.props
      ? parseJson<Query>(options.props, '--props')
      : {};
    const res = await this.api.singleTaxExport(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
