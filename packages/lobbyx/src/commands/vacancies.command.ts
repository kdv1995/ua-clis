import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { LobbyXService } from '../lobbyx.service';

interface VacanciesOptions {
  source?: string;
  raw?: boolean;
}

@Command({
  name: 'vacancies',
  description: 'List open partner vacancies (sources: arsenal, rezerv, diia).',
})
export class VacanciesCommand extends CommandRunner {
  constructor(
    private readonly api: LobbyXService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VacanciesOptions): Promise<void> {
    const res = await this.api.vacancies(options.source ?? 'arsenal');
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-s, --source <source>',
    description: 'Vacancy feed: arsenal | rezerv | diia (default arsenal)',
  })
  parseSource(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
