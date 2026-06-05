import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { YouControlService } from '../youcontrol.service';

interface CompanyOptions {
  raw?: boolean;
}

@Command({
  name: 'company',
  description: 'Look up a company by EDRPOU / registration code (GET /company/{code}).',
  arguments: '<code>',
})
export class CompanyCommand extends CommandRunner {
  constructor(
    private readonly api: YouControlService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyOptions): Promise<void> {
    const [code] = params;
    if (!code) {
      throw new ConfigError('A company <code> (EDRPOU) argument is required.');
    }
    const res = await this.api.company(code);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
