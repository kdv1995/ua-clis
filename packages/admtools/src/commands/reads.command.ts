import { Command, CommandRunner, Option } from 'nest-commander';
import { ConfigError, OutputService } from '@ua-cli/core';
import { AdmtoolsService } from '../admtools.service';

interface RawOption {
  raw?: boolean;
}

@Command({ name: 'balance', description: 'Show the account balance (billing/balance_get).' })
export class BalanceCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.balance(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'zones', description: 'List domain zones with pricing (domain/zones).' })
export class ZonesCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.zones(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'domain-check',
  description: 'Check domain availability (domain/check).',
  arguments: '<domain>',
})
export class DomainCheckCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [domain] = params;
    if (!domain) throw new ConfigError('<domain> is required, e.g. example.com.ua.');
    this.out.print(await this.api.checkDomain(domain), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({ name: 'domains', description: 'List domains managed on the account DNS (dns/list).' })
export class DomainsCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: RawOption): Promise<void> {
    this.out.print(await this.api.domains(), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

@Command({
  name: 'dns-records',
  description: 'List DNS records for a domain (dns/records_list).',
  arguments: '<domainId>',
})
export class DnsRecordsCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: RawOption): Promise<void> {
    const [domainId] = params;
    if (!domainId) throw new ConfigError('<domainId> is required (from the `domains` command).');
    this.out.print(await this.api.dnsRecords(domainId), { raw: o.raw });
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface GetIdOptions extends RawOption {
  type?: string;
  name?: string;
}

@Command({
  name: 'get-id',
  description: 'Resolve an object id by type + value (get_id).',
})
export class GetIdCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(_p: string[], o: GetIdOptions): Promise<void> {
    if (!o.type || !o.name) throw new ConfigError('--type <type> and --name <value> are required.');
    this.out.print(await this.api.getId(o.type, o.name), { raw: o.raw });
  }
  @Option({ flags: '-t, --type <type>', description: 'Object type (e.g. domain)' })
  parseType(v: string): string {
    return v;
  }
  @Option({ flags: '-n, --name <value>', description: 'Object value to resolve' })
  parseName(v: string): string {
    return v;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
