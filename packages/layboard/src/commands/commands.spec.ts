import { VacanciesCommand } from './vacancies.command';
import { FeedCommand } from './feed.command';

function mocks(items = [{ title: 'A' }, { title: 'B' }, { title: 'C' }]) {
  const feed = { title: 'Feed', items };
  const api = {
    latest: jest.fn().mockResolvedValue(feed),
    feed: jest.fn().mockResolvedValue(feed),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('VacanciesCommand', () => {
  it('passes locale/type and prints the items', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], { locale: 'ua', type: 'vacancy' });
    expect(api.latest).toHaveBeenCalledWith({ locale: 'ua', type: 'vacancy' });
    expect(out.print).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Feed', count: 3 }),
      { raw: undefined },
    );
  });

  it('applies --limit by slicing items', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], { limit: 2 });
    expect(out.print).toHaveBeenCalledWith(
      expect.objectContaining({ count: 2 }),
      { raw: undefined },
    );
  });
});

describe('FeedCommand', () => {
  it('fetches an arbitrary feed path and applies --limit', async () => {
    const { api, out } = mocks();
    const cmd = new FeedCommand(api as never, out as never);
    await cmd.run(['/rss?type=vacancy'], { limit: 1 });
    expect(api.feed).toHaveBeenCalledWith('/rss?type=vacancy');
    expect(out.print).toHaveBeenCalledWith(
      expect.objectContaining({ count: 1 }),
      { raw: undefined },
    );
  });
});
