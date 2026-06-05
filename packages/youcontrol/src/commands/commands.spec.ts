import { ConfigError } from '@ua-cli/core';
import { CompanyCommand } from './company.command';
import { SearchCommand } from './search.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    company: jest.fn().mockResolvedValue({ id: 'c1' }),
    search: jest.fn().mockResolvedValue({ items: [] }),
    request: jest.fn().mockResolvedValue({ ok: true }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('CompanyCommand', () => {
  it('looks up by code and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['12345678'], { raw: true });
    expect(api.company).toHaveBeenCalledWith('12345678');
    expect(out.print).toHaveBeenCalledWith({ id: 'c1' }, { raw: true });
  });

  it('throws ConfigError when no code is given', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.company).not.toHaveBeenCalled();
  });
});

describe('SearchCommand', () => {
  it('searches with the --query value and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { query: 'rozetka' });
    expect(api.search).toHaveBeenCalledWith('rozetka');
    expect(out.print).toHaveBeenCalledWith({ items: [] }, { raw: undefined });
  });

  it('throws ConfigError when --query is missing', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.search).not.toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards method/path/params', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'company/1/finance'], { props: '{"year":2024}' });
    expect(api.request).toHaveBeenCalledWith('GET', 'company/1/finance', { year: 2024 });
  });

  it('defaults to empty params when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['GET', 'search'], {});
    expect(api.request).toHaveBeenCalledWith('GET', 'search', {});
  });

  it('throws ConfigError when method or path is missing', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET'], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['GET', 'search'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });
});
