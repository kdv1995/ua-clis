import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface CompanyOptions {
  raw?: boolean;
}

@Command({
  name: 'company',
  description: 'Look up a company by EDRPOU code (GET /company/{code}).',
  arguments: '<code>',
})
export class CompanyCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyOptions): Promise<void> {
    const [code] = params;
    if (!code) {
      throw new ConfigError('A company EDRPOU <code> argument is required.');
    }
    const res = await this.api.getCompany(code);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
