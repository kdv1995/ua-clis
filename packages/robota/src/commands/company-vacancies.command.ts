import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface CompanyVacanciesOptions {
  raw?: boolean;
}

@Command({
  name: 'company-vacancies',
  description: 'List a company\'s vacancies (GET /company/{id}/vacancies).',
  arguments: '<id>',
})
export class CompanyVacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: CompanyVacanciesOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.companyVacancies(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
