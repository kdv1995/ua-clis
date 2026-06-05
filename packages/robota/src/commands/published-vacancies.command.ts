import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface PublishedVacanciesOptions {
  raw?: boolean;
}

@Command({
  name: 'published-vacancies',
  description:
    'List published vacancies for a company notebook (GET /companies/{notebookId}/published-vacancies).',
  arguments: '<notebookId>',
})
export class PublishedVacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: PublishedVacanciesOptions): Promise<void> {
    const [notebookId] = params;
    const res = await this.api.publishedVacancies(notebookId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
