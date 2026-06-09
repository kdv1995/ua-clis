import { Command, CommandRunner, Option } from 'nest-commander';
import { CliError, ConfigError, OutputService } from '@ua-cli/core';
import { AdmtoolsService } from '../admtools.service';

const DNS_TYPES = ['A', 'AAAA', 'ALIAS', 'CAA', 'CNAME', 'MX', 'NS', 'TXT'];

interface DnsAddOptions {
  type?: string;
  record?: string;
  data?: string;
  priority?: string;
  confirm?: boolean;
  raw?: boolean;
}

@Command({
  name: 'dns-add',
  description: 'Add a DNS record to a domain (dns/record_add). Requires --confirm.',
  arguments: '<domainId>',
})
export class DnsAddCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: DnsAddOptions): Promise<void> {
    const [domainId] = params;
    if (!domainId) throw new ConfigError('<domainId> is required (from the `domains` command).');
    if (!o.type || !o.record || !o.data) {
      throw new ConfigError('--type, --record and --data are all required.');
    }
    const type = o.type.toUpperCase();
    if (!DNS_TYPES.includes(type)) {
      throw new ConfigError(`--type must be one of: ${DNS_TYPES.join(', ')}.`);
    }
    if (!o.confirm) {
      throw new CliError(
        `dns-add will create a ${type} record "${o.record}" → "${o.data}" on domain ${domainId}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(
      await this.api.addDnsRecord({
        domainId,
        type,
        record: o.record,
        data: o.data,
        priority: o.priority !== undefined ? Number(o.priority) : undefined,
      }),
      { raw: o.raw },
    );
  }
  @Option({ flags: '-t, --type <type>', description: `Record type (${DNS_TYPES.join(', ')})` })
  parseType(v: string): string {
    return v;
  }
  @Option({ flags: '--record <name>', description: 'Subdomain name (www, @, mail …; @ = apex)' })
  parseRecord(v: string): string {
    return v;
  }
  @Option({ flags: '-d, --data <value>', description: 'IP, hostname, or text value' })
  parseData(v: string): string {
    return v;
  }
  @Option({ flags: '-p, --priority <n>', description: 'Priority for MX records (default 0)' })
  parsePriority(v: string): string {
    return v;
  }
  @Option({ flags: '--confirm', description: 'Confirm creating the DNS record' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface DnsDeleteOptions {
  confirm?: boolean;
  raw?: boolean;
}

@Command({
  name: 'dns-delete',
  description: 'Delete a DNS record by subdomain id (dns/record_delete). Requires --confirm.',
  arguments: '<subdomainId>',
})
export class DnsDeleteCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: DnsDeleteOptions): Promise<void> {
    const [subdomainId] = params;
    if (!subdomainId) {
      throw new ConfigError('<subdomainId> is required (the record `id` from `dns-records`).');
    }
    if (!o.confirm) {
      throw new CliError(
        `dns-delete will permanently remove DNS record ${subdomainId}. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.deleteDnsRecord(subdomainId), { raw: o.raw });
  }
  @Option({ flags: '--confirm', description: 'Confirm deleting the DNS record' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}

interface DomainAddNsOptions {
  confirm?: boolean;
  raw?: boolean;
}

@Command({
  name: 'domain-add-ns',
  description: 'Add a domain to the NS servers (dns/add_foreign_domain). Requires --confirm.',
  arguments: '<domain>',
})
export class DomainAddNsCommand extends CommandRunner {
  constructor(private readonly api: AdmtoolsService, private readonly out: OutputService) {
    super();
  }
  async run(params: string[], o: DomainAddNsOptions): Promise<void> {
    const [domain] = params;
    if (!domain) throw new ConfigError('<domain> is required, e.g. example.com.');
    if (!o.confirm) {
      throw new CliError(
        `domain-add-ns will add "${domain}" to the NS servers. Re-run with --confirm to proceed.`,
        3,
      );
    }
    this.out.print(await this.api.addForeignDomain(domain), { raw: o.raw });
  }
  @Option({ flags: '--confirm', description: 'Confirm adding the domain' })
  parseConfirm(): boolean {
    return true;
  }
  @Option({ flags: '-r, --raw', description: 'Compact single-line JSON output' })
  parseRaw(): boolean {
    return true;
  }
}
