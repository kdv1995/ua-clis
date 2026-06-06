import { ConfigError } from '@ua-cli/core';
import { SearchCommand } from './search.command';
import { DeclarationCommand } from './declaration.command';
import { CountriesCommand } from './countries.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    search: jest.fn().mockResolvedValue({ data: [] }),
    declaration: jest.fn().mockResolvedValue({ data: {} }),
    countries: jest.fn().mockResolvedValue({ data: [] }),
    call: jest.fn().mockResolvedValue({ data: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SearchCommand', () => {
  it('merges --query and --year into the query object', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { query: 'іванов', year: 2023 });
    expect(api.search).toHaveBeenCalledWith({ query: 'іванов', declaration_year: 2023 });
  });

  it('merges --page and --props, with explicit flags winning on conflict', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { page: 2, props: '{"declaration_type":1,"page":9}' });
    expect(api.search).toHaveBeenCalledWith({ declaration_type: 1, page: 2 });
  });

  it('passes an empty query object when no flags or props are given', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.search).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.search).not.toHaveBeenCalled();
  });
});

describe('DeclarationCommand', () => {
  it('forwards the id argument to the service', async () => {
    const { api, out } = mocks();
    const cmd = new DeclarationCommand(api as never, out as never);
    await cmd.run(['abc-123'], {});
    expect(api.declaration).toHaveBeenCalledWith('abc-123');
  });
});

describe('CountriesCommand', () => {
  it('calls the countries reference', async () => {
    const { api, out } = mocks();
    const cmd = new CountriesCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.countries).toHaveBeenCalled();
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path and props', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/v2/documents/list'], { props: '{"page":2}' });
    expect(api.call).toHaveBeenCalledWith('/v2/documents/list', { page: 2 });
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['x'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
  });
});
