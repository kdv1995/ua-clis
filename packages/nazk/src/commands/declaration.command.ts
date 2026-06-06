import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { NazkService } from '../nazk.service';

interface DeclarationOptions {
  raw?: boolean;
}

@Command({
  name: 'declaration',
  description: 'Fetch a single asset declaration by id.',
  arguments: '<id>',
})
export class DeclarationCommand extends CommandRunner {
  constructor(
    private readonly api: NazkService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: DeclarationOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.declaration(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
