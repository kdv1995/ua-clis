import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, Query, parseJson } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface SanctionsOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'sanctions',
  description: 'Sanctions lookup (GET /sanctions). Pass filters via --props.',
})
export class SanctionsCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: SanctionsOptions): Promise<void> {
    const query = options.props ? parseJson<Query>(options.props, '--props') : {};
    const res = await this.api.getSanctions(query);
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
