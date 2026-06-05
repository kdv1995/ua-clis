import { Command, CommandRunner, Option } from 'nest-commander';
import { OutputService, Query, parseJson } from '@ua-cli/core';
import { OpendatabotService } from '../opendatabot.service';

interface VehicleOptions {
  props?: string;
  raw?: boolean;
}

@Command({
  name: 'vehicle',
  description: 'Vehicle lookup (GET /vehicle). Pass filters via --props.',
})
export class VehicleCommand extends CommandRunner {
  constructor(
    private readonly api: OpendatabotService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: VehicleOptions): Promise<void> {
    const query = options.props ? parseJson<Query>(options.props, '--props') : {};
    const res = await this.api.getVehicle(query);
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
