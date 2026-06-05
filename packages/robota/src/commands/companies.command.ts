import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface CompaniesOptions {
  raw?: boolean;
}

@Command({
  name: 'companies',
  description: 'List companies (GET /companies).',
})
export class CompaniesCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CompaniesOptions): Promise<void> {
    const res = await this.api.companies();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
