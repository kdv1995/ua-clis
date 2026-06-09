import {
  BalanceCommand,
  ZonesCommand,
  DomainCheckCommand,
  DomainsCommand,
  DnsRecordsCommand,
  GetIdCommand,
} from './reads.command';
import {
  DnsAddCommand,
  DnsDeleteCommand,
  DomainAddNsCommand,
} from './dns-write.command';
import { CallCommand } from './call.command';

export const commands = [
  // Billing
  BalanceCommand,
  // Domains
  ZonesCommand,
  DomainCheckCommand,
  GetIdCommand,
  // DNS
  DomainsCommand,
  DnsRecordsCommand,
  DnsAddCommand,
  DnsDeleteCommand,
  DomainAddNsCommand,
  // Generic escape hatch
  CallCommand,
];
