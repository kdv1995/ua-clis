import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson, type Query } from '@ua-cli/core';
import { HotlineService } from '../hotline.service';

interface AdvicesOptions {
  props?: string;
  raw?: boolean;
}

/**
 * List recommended bids (GET /offers/advices). Optional query params are
 * supplied as a JSON object via --props.
 */
@Command({
  name: 'advices',
  description: 'List recommended bids (GET /offers/advices) with optional query from --props JSON.',
})
export class AdvicesCommand extends CommandRunner {
  constructor(
    private readonly api: HotlineService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AdvicesOptions): Promise<void> {
    const props = options.props ? parseJson<Query>(options.props, '--props') : {};
    const data = await this.api.advices(props);
    this.out.print(data, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
