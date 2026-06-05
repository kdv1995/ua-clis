import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { PromService } from '../prom.service';

interface ClientGetOptions {
  raw?: boolean;
}

@Command({
  name: 'client-get',
  description: 'Get a single client by id (GET /clients/{id}).',
  arguments: '<id>',
})
export class ClientGetCommand extends CommandRunner {
  constructor(
    private readonly api: PromService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ClientGetOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A client <id> argument is required.');
    }
    const res = await this.api.getClient(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
