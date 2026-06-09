import { CliError, ConfigError } from '@ua-cli/core';
import {
  BalanceCommand,
  DomainCheckCommand,
  DnsRecordsCommand,
} from './reads.command';
import { DnsAddCommand, DnsDeleteCommand } from './dns-write.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    balance: jest.fn().mockResolvedValue({ result: true, response: { balance: '0.00' } }),
    checkDomain: jest.fn().mockResolvedValue({ result: true, response: {} }),
    dnsRecords: jest.fn().mockResolvedValue({ result: true, response: { list: [] } }),
    addDnsRecord: jest.fn().mockResolvedValue({ result: true, response: {} }),
    deleteDnsRecord: jest.fn().mockResolvedValue({ result: true, response: {} }),
    call: jest.fn().mockResolvedValue({ result: true, response: {} }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('read commands', () => {
  it('BalanceCommand prints the balance envelope', async () => {
    const { api, out } = mocks();
    await new BalanceCommand(api as never, out as never).run([], { raw: true });
    expect(api.balance).toHaveBeenCalled();
    expect(out.print).toHaveBeenCalledWith({ result: true, response: { balance: '0.00' } }, { raw: true });
  });

  it('DomainCheckCommand requires <domain>', async () => {
    const { api, out } = mocks();
    await expect(
      new DomainCheckCommand(api as never, out as never).run([], {}),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.checkDomain).not.toHaveBeenCalled();
  });

  it('DnsRecordsCommand forwards the domain id', async () => {
    const { api, out } = mocks();
    await new DnsRecordsCommand(api as never, out as never).run(['42'], {});
    expect(api.dnsRecords).toHaveBeenCalledWith('42');
  });
});

describe('DnsAddCommand', () => {
  it('refuses without --confirm (exit code 3) and does not write', async () => {
    const { api, out } = mocks();
    try {
      await new DnsAddCommand(api as never, out as never).run(['5'], {
        type: 'A',
        record: '@',
        data: '1.2.3.4',
      });
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.addDnsRecord).not.toHaveBeenCalled();
  });

  it('rejects an unknown record type with ConfigError', async () => {
    const { api, out } = mocks();
    await expect(
      new DnsAddCommand(api as never, out as never).run(['5'], {
        type: 'ZZ',
        record: '@',
        data: 'x',
        confirm: true,
      }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(api.addDnsRecord).not.toHaveBeenCalled();
  });

  it('requires type, record and data', async () => {
    const { api, out } = mocks();
    await expect(
      new DnsAddCommand(api as never, out as never).run(['5'], { type: 'A', confirm: true }),
    ).rejects.toBeInstanceOf(ConfigError);
  });

  it('forwards the typed params when confirmed', async () => {
    const { api, out } = mocks();
    await new DnsAddCommand(api as never, out as never).run(['5'], {
      type: 'mx',
      record: '@',
      data: 'mail.example.com',
      priority: '10',
      confirm: true,
    });
    expect(api.addDnsRecord).toHaveBeenCalledWith({
      domainId: '5',
      type: 'MX',
      record: '@',
      data: 'mail.example.com',
      priority: 10,
    });
  });
});

describe('DnsDeleteCommand', () => {
  it('refuses without --confirm (exit code 3)', async () => {
    const { api, out } = mocks();
    try {
      await new DnsDeleteCommand(api as never, out as never).run(['900'], {});
      fail('expected throw');
    } catch (err) {
      expect(err).toBeInstanceOf(CliError);
      expect((err as CliError).exitCode).toBe(3);
    }
    expect(api.deleteDnsRecord).not.toHaveBeenCalled();
  });

  it('deletes when confirmed', async () => {
    const { api, out } = mocks();
    await new DnsDeleteCommand(api as never, out as never).run(['900'], { confirm: true });
    expect(api.deleteDnsRecord).toHaveBeenCalledWith('900');
  });
});

describe('CallCommand', () => {
  it('parses --data JSON and forwards action + params', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['domain/check'], {
      data: '{"domain":"x.com"}',
    });
    expect(api.call).toHaveBeenCalledWith('domain/check', { domain: 'x.com' }, {});
  });

  it('defaults data and query to empty objects', async () => {
    const { api, out } = mocks();
    await new CallCommand(api as never, out as never).run(['dns/list'], {});
    expect(api.call).toHaveBeenCalledWith('dns/list', {}, {});
  });

  it('throws ConfigError on malformed --data JSON', async () => {
    const { api, out } = mocks();
    await expect(
      new CallCommand(api as never, out as never).run(['dns/list'], { data: '{bad' }),
    ).rejects.toBeInstanceOf(ConfigError);
  });
});
