import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { TalentUaService } from '../talentua.service';

interface ResumesOptions {
  props?: string;
  raw?: boolean;
}

/**
 * BEST-GUESS endpoint: lists resumes via GET /resumes. The exact path and query
 * params must be verified against https://talentuaen.docs.apiary.io.
 */
@Command({
  name: 'resumes',
  description: 'List resumes (GET /resumes) — best-guess endpoint, verify against docs',
})
export class ResumesCommand extends CommandRunner {
  constructor(
    private readonly api: TalentUaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: ResumesOptions): Promise<void> {
    const query = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.resumes(query);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of query parameters' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
