import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService } from '@ua-cli/core';
import { MonobankPersonalService } from '../monobank-personal.service';

interface CurrencyOptions {
  raw?: boolean;
}

/**
 * Public currency rates (GET /bank/currency). No token required — this command
 * works without any credentials configured.
 */
@Command({
  name: 'currency',
  description: 'Get public currency rates (GET /bank/currency). No token required.',
})
export class CurrencyCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankPersonalService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: CurrencyOptions): Promise<void> {
    const res = await this.api.currency();
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
