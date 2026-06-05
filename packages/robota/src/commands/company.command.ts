import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface CompanyOptions {
  raw?: boolean;
}

@Command({
  name: 'company',
  description: 'Get a single company (GET /company/{id}).',
  arguments: '<id>',
})
export class CompanyCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.company(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
