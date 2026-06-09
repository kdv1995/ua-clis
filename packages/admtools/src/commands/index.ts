import {
  BalanceCommand,
  ZonesCommand,
  DomainCheckCommand,
  DomainPricesCommand,
  DomainsCommand,
  DnsRecordsCommand,
  DnsNameserversCommand,
  HostingAccountsCommand,
  MailListCommand,
  ServicesCommand,
  PlansCommand,
  GetIdCommand,
} from './reads.command';
import {
  DnsAddCommand,
  DnsDeleteCommand,
  DomainAddNsCommand,
} from './dns-write.command';
import { CallCommand } from './call.command';

export const commands = [
  // Account / Billing
  BalanceCommand,
  ServicesCommand,
  PlansCommand,
  // Domains
  ZonesCommand,
  DomainCheckCommand,
  DomainPricesCommand,
  GetIdCommand,
  // DNS
  DomainsCommand,
  DnsRecordsCommand,
  DnsNameserversCommand,
  DnsAddCommand,
  DnsDeleteCommand,
  DomainAddNsCommand,
  // Hosting / Mail
  HostingAccountsCommand,
  MailListCommand,
  // Generic escape hatch
  CallCommand,
];
