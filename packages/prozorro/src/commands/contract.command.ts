import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ProzorroService } from '../prozorro.service';

interface ContractOptions {
  raw?: boolean;
}

@Command({
  name: 'contract',
  description: 'Fetch a single contract by id (GET /contracts/{id}).',
  arguments: '<id>',
})
export class ContractCommand extends CommandRunner {
  constructor(
    private readonly api: ProzorroService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: ContractOptions): Promise<void> {
    const [id] = params;
    if (!id) {
      throw new ConfigError('A contract <id> argument is required.');
    }
    const res = await this.api.getContract(id);
    this.out.print(res.data, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
