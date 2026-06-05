import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface VacancyOptions {
  raw?: boolean;
}

@Command({
  name: 'vacancy',
  description: 'Get a single vacancy (GET /vacancy/{id}).',
  arguments: '<id>',
})
export class VacancyCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: VacancyOptions): Promise<void> {
    const [id] = params;
    const res = await this.api.vacancy(id);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
