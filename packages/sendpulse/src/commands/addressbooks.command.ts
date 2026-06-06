import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { SendpulseService } from '../sendpulse.service';

interface AddressBooksOptions {
  raw?: boolean;
}

@Command({
  name: 'addressbooks',
  description: 'List mailing address books (GET /addressbooks).',
})
export class AddressBooksCommand extends CommandRunner {
  constructor(
    private readonly api: SendpulseService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: AddressBooksOptions): Promise<void> {
    const res = await this.api.addressBooks();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
