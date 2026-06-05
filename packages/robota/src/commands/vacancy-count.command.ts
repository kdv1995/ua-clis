import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { RobotaService } from '../robota.service';

interface VacancyCountOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'vacancy-count',
  description: 'Count vacancies matching filters (GET /vacancy/count). Pass query params via --props.',
})
export class VacancyCountCommand extends CommandRunner {
  constructor(
    private readonly api: RobotaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VacancyCountOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.vacancyCount(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query params' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
