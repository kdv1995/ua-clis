import { ConfigError } from '@ua-cli/core';
import { SearchCommand } from './search.command';
import { CallCommand } from './call.command';

/** Direct-instantiation unit tests: fast, deterministic, no nest-commander runtime. */
function mocks() {
  const api = {
    search: jest.fn().mockResolvedValue({ jobs: [], hits: 0 }),
    call: jest.fn().mockResolvedValue({ jobs: [] }),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('SearchCommand', () => {
  it('maps options to search params and prints the result', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], {
      keywords: 'developer',
      location: 'Kyiv',
      page: 2,
      pagesize: 10,
      sort: 'date',
      locale: 'en_GB',
    });
    expect(api.search).toHaveBeenCalledWith({
      keywords: 'developer',
      location: 'Kyiv',
      page: 2,
      pagesize: 10,
      sort: 'date',
      localeCode: 'en_GB',
    });
    expect(out.print).toHaveBeenCalledWith({ jobs: [], hits: 0 }, { raw: undefined });
  });

  it('passes raw through and leaves locale undefined for the service default', async () => {
    const { api, out } = mocks();
    const cmd = new SearchCommand(api as never, out as never);
    await cmd.run([], { keywords: 'qa', raw: true });
    expect(api.search).toHaveBeenCalledWith(
      expect.objectContaining({ keywords: 'qa', localeCode: undefined }),
    );
    expect(out.print).toHaveBeenCalledWith({ jobs: [], hits: 0 }, { raw: true });
  });
});

describe('CallCommand', () => {
  it('parses --props JSON and forwards the path', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/v4/query'], { props: '{"keywords":"eng"}' });
    expect(api.call).toHaveBeenCalledWith('/v4/query', { keywords: 'eng' });
    expect(out.print).toHaveBeenCalled();
  });

  it('defaults to empty properties when --props is omitted', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await cmd.run(['/v4/query'], {});
    expect(api.call).toHaveBeenCalledWith('/v4/query', {});
  });

  it('throws ConfigError on malformed --props JSON', async () => {
    const { api, out } = mocks();
    const cmd = new CallCommand(api as never, out as never);
    await expect(cmd.run(['/v4/query'], { props: '{bad' })).rejects.toBeInstanceOf(ConfigError);
    expect(api.call).not.toHaveBeenCalled();
  });
});
