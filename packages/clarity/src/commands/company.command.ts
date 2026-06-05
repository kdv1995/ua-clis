import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { ClarityService } from '../clarity.service';

interface CompanyOptions {
  raw?: boolean;
}

@Command({
  name: 'company',
  description: 'Look up a company / legal entity by EDR code (ЄДРПОУ).',
  arguments: '<code>',
})
export class CompanyCommand extends CommandRunner {
  constructor(
    private readonly api: ClarityService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyOptions): Promise<void> {
    const [code] = params;
    if (!code) {
      throw new ConfigError('A company EDR code is required: company <code>');
    }
    const res = await this.api.company(code);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
