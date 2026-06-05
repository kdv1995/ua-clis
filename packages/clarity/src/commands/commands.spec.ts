import { ConfigError } from '@ua-cli/core';
import { CompanyCommand } from './company.command';
import { MethodCommand } from './method.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    company: jest.fn().mockResolvedValue({ data: { name: 'ACME' } }),
    method: jest.fn().mockResolvedValue({ data: [] }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CompanyCommand', () => {
  it('looks up a company by code and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['12345678'], {});
    expect(api.company).toHaveBeenCalledWith('12345678');
    expect(out.print).toHaveBeenCalledWith({ data: { name: 'ACME' } }, { raw: undefined });
  });

  it('passes the raw flag through to print', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['12345678'], { raw: true });
    expect(out.print).toHaveBeenCalledWith(expect.anything(), { raw: true });
  });

  it('throws ConfigError when no code is given', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.company).not.toHaveBeenCalled();
  });
});

describe('MethodCommand', () => {
  it('parses --props JSON and forwards the method name and params', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await cmd.run(['tender.ids'], { props: '{"region":"Kyiv"}' });
    expect(api.method).toHaveBeenCalledWith('tender.ids', { region: 'Kyiv' });
  });

  it('defaults to empty params when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await cmd.run(['edr.info'], {});
    expect(api.method).toHaveBeenCalledWith('edr.info', {});
  });

  it('throws ConfigError when no method name is given', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.method).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new MethodCommand(api as never, out as never);
    await expect(cmd.run(['m'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['edr.info', 'edr/1'], { props: '{"a":1}' });
    expect(api.call).toHaveBeenCalledWith('edr/1', { a: 1 });
  });

  it('defaults to empty params when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['edr.info', 'edr/1'], {});
    expect(api.call).toHaveBeenCalledWith('edr/1', {});
  });

  it('throws ConfigError when no path is given', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['edr.info'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['M', 'p'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
