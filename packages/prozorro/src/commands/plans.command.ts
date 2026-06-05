import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface PlansOptions {
  offset?: string;
  raw?: boolean;
}

@Command({
  name: 'plans',
  description: 'List a page of procurement plans (GET /plans). Use --offset to page.',
})
export class PlansCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: PlansOptions): Promise<void> {
    const res = await this.api.getPlans({ offset: options.offset });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-o, --offset <cursor>', description: 'Opaque pagination cursor from next_page' })
  parseOffset(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
