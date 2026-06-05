import { ConfigError } from '@ua-cli/core';
import { SearchCommand } from './search.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    search: jest.fn().mockResolvedValue({ totalCount: 1, jobs: [{ title: 'Dev' }] }),
    request: jest.fn().mockResolvedValue({ totalCount: 0, jobs: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SearchCommand', () => {
  it('requires --keywords', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await expect(cmd.run([], {})).rejects.toBeInstanceOf(ConfigError);
    expect(api.search).not.toHaveBeenCalled();
  });

  it('searches with keywords and prints the response', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { keywords: 'developer' });
    expect(api.search).toHaveBeenCalledWith({
      keywords: 'developer',
      location: undefined,
      page: undefined,
    });
    expect(out.print).toHaveBeenCalledWith(
      { totalCount: 1, jobs: [{ title: 'Dev' }] },
      { raw: undefined },
    );
  });

  it('forwards location and page', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { keywords: 'qa', location: 'Kyiv', page: 2, raw: true });
    expect(api.search).toHaveBeenCalledWith({ keywords: 'qa', location: 'Kyiv', page: 2 });
    expect(out.print).toHaveBeenCalledWith(expect.any(Object), { raw: true });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards it as the body', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run([], { props: '{"keywords":"rust","radius":"50"}' });
    expect(api.request).toHaveBeenCalledWith({ keywords: 'rust', radius: '50' });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to an empty body when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run([], {});
    expect(api.request).toHaveBeenCalledWith({});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run([], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.request).not.toHaveBeenCalled();
  });
});
