import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { HoroshopService } from '../horoshop.service';

interface UsersExportOptions {
  props?: string;
  raw?: boolean;
}

/** Export users (POST /api/users/export/). Read-only. */
@Command({
  name: 'users-export',
  description: 'Export users (POST /api/users/export/).',
})
export class UsersExportCommand extends CommandRunner {
  constructor(
    private readonly api: HoroshopService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: UsersExportOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.exportUsers(props);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '--props <json>', description: 'JSON object of request filters/fields' })
  parseProps(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
