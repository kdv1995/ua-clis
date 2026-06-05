import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface DocOptions {
  raw?: boolean;
}

@Command({
  name: 'doc',
  description: 'Get the latest Ukrposhta eCom docs text (GET /doc).',
})
export class DocCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DocOptions): Promise<void> {
    const res = await this.api.getDoc();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
