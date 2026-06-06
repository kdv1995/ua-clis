import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { SerpstatService } from '../serpstat.service';

interface DomainKeywordsOptions {
  domain?: string;
  se?: string;
  raw?: boolean;
}

@Command({
  name: 'domain-keywords',
  description:
    'Keywords a domain ranks for (SerpstatDomainProcedure.getDomainKeywords).',
})
export class DomainKeywordsCommand extends CommandRunner {
  constructor(
    private readonly api: SerpstatService,
    private readonly out: OutputService,
  ) {
    super();
  }

  async run(_params: string[], options: DomainKeywordsOptions): Promise<void> {
    if (!options.domain) {
      throw new ConfigError('--domain is required.');
    }
    const res = await this.api.domainKeywords({ domain: options.domain, se: options.se });
    this.out.print(res, { raw: options.raw });
  }

  @Option({ flags: '-d, --domain <domain>', description: 'Domain to analyze, e.g. example.com' })
  parseDomain(value: string): string {
    return value;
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
