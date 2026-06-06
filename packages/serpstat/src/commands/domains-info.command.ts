import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SerpstatService } from '../serpstat.service';

interface DomainsInfoOptions {
  domains?: string[];
  se?: string;
  raw?: boolean;
}

@Command({
  name: 'domains-info',
  description:
    'Summary SEO metrics for one or more domains (SerpstatDomainProcedure.getDomainsInfo).',
})
export class DomainsInfoCommand extends CommandRunner {
  constructor(
    private readonly api: SerpstatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DomainsInfoOptions): Promise<void> {
    if (!options.domains || options.domains.length === 0) {
      throw new ConfigError('--domains requires at least one domain.');
    }
    const res = await this.api.domainsInfo({ domains: options.domains, se: options.se });
    this.out.print(res, { raw: options.raw });
  }

  @Option({
    flags: '-d, --domains <domains...>',
    description: 'One or more domains, e.g. example.com other.com',
  })
  parseDomains(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  @Option({ flags: '-s, --se <se>', description: 'Search engine database (default g_ua)' })
  parseSe(value: string): string {
    return value;
  }

  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
