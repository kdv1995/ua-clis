import { ConfigError } from '@ua-cli/core';
import { MethodCommand } from './method.command';
import { DomainKeywordsCommand } from './domain-keywords.command';
import { DomainsInfoCommand } from './domains-info.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    rpc: jest.fn().mockResolvedValue({ ok: true }),
    domainKeywords: jest.fn().mockResolvedValue([{ keyword: 'seo' }]),
    domainsInfo: jest.fn().mockResolvedValue([{ domain: 'example.com' }]),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('MethodCommand', () => {
  it('parses --props JSON and forwards the rpc method', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await cmd.run(['SerpstatDomainProcedure.getDomainsInfo'], { props: '{"a":1}' });
    expect(api.rpc).toHaveBeenCalledWith('SerpstatDomainProcedure.getDomainsInfo', { a: 1 });
    expect(out.print).toHaveBeenCalledWith({ ok: true }, { raw: undefined });
  });

  it('defaults to empty params when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await cmd.run(['SerpstatDomainProcedure.getDomainsInfo'], {});
    expect(api.rpc).toHaveBeenCalledWith('SerpstatDomainProcedure.getDomainsInfo', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await expect(cmd.run(['M.m'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('DomainKeywordsCommand', () => {
  it('requires --domain', async () => {
    const { api, out } = mocks();
    const cmd = new DomainKeywordsCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.domainKeywords).not.toHaveBeenCalled();
  });

  it('calls the API with the domain and optional se, then prints', async () => {
    const { api, out } = mocks();
    const cmd = new DomainKeywordsCommand(api as never, out as never);
    await cmd.run([], { domain: 'example.com', se: 'g_ua', raw: true });
    expect(api.domainKeywords).toHaveBeenCalledWith({ domain: 'example.com', se: 'g_ua' });
    expect(out.print).toHaveBeenCalledWith([{ keyword: 'seo' }], { raw: true });
  });
});

describe('DomainsInfoCommand', () => {
  it('requires at least one --domains entry', async () => {
    const { api, out } = mocks();
    const cmd = new DomainsInfoCommand(api as never, out as never);
    await expect(cmd.run([], { domains: [] })).rejects.toBeInstanceOf(ConfigError);
    expect(api.domainsInfo).not.toHaveBeenCalled();
  });

  it('forwards the domains array and se to the service', async () => {
    const { api, out } = mocks();
    const cmd = new DomainsInfoCommand(api as never, out as never);
    await cmd.run([], { domains: ['a.com', 'b.com'], se: 'g_us' });
    expect(api.domainsInfo).toHaveBeenCalledWith({ domains: ['a.com', 'b.com'], se: 'g_us' });
    expect(out.print).toHaveBeenCalled();
  });
});
