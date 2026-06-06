import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { SmsClubService } from '../smsclub.service';

interface OriginatorsOptions {
  raw?: boolean;
}

@Command({
  name: 'originators',
  description: 'List approved sender names (POST /v1/sms/originator).',
})
export class OriginatorsCommand extends CommandRunner {
  constructor(
    private readonly api: SmsClubService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: OriginatorsOptions): Promise<void> {
    const res = await this.api.originators();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
