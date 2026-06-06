import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { MonobankPersonalService } from '../monobank-personal.service';

interface ClientInfoOptions {
  raw?: boolean;
}

@Command({
  name: 'client-info',
  description: 'Get client info: accounts and jars (GET /personal/client-info).',
})
export class ClientInfoCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankPersonalService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ClientInfoOptions): Promise<void> {
    const res = await this.api.clientInfo();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
