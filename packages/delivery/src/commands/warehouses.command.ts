import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, parseJson } from '@ua-cli/core';
import { DeliveryService } from '../delivery.service';

interface WarehousesOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'warehouses',
  description: 'List/search reference warehouses (public).',
})
export class WarehousesCommand extends CommandRunner {
  constructor(
    private readonly api: DeliveryService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: WarehousesOptions): Promise<void> {
    const props = options.props
      ? parseJson<Record<string, unknown>>(options.props, '--props')
      : {};
    const res = await this.api.warehouses(props);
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
