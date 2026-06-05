import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { MonobankService } from '../monobank.service';

interface WalletListOptions {
  raw?: boolean;
}

@Command({
  name: 'wallet-list',
  description: 'List saved cards for a wallet (GET /api/merchant/wallet).',
  arguments: '<walletId>',
})
export class WalletListCommand extends CommandRunner {
  constructor(
    private readonly api: MonobankService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: WalletListOptions): Promise<void> {
    const [walletId] = params;
    if (!walletId) {
      throw new ConfigError('<walletId> is required.');
    }
    const res = await this.api.walletList(walletId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
