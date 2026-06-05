import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { UkrposhtaService } from '../ukrposhta.service';

interface AddressGetOptions {
  raw?: boolean;
}

@Command({
  name: 'address-get',
  description: 'Get an address by id (GET /addresses/{addressId}).',
  arguments: '<addressId>',
})
export class AddressGetCommand extends CommandRunner {
  constructor(
    private readonly api: UkrposhtaService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(params: string[], options: AddressGetOptions): Promise<void> {
    const [addressId] = params;
    if (!addressId) {
      throw new ConfigError('An <addressId> argument is required.');
    }
    const res = await this.api.getAddress(addressId);
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
