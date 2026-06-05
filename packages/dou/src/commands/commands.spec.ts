import { VacanciesCommand } from './vacancies.command';
import { CompanyCommand } from './company.command';
import { FeedCommand } from './feed.command';

function mocks(items = [{ title: 'A' }, { title: 'B' }, { title: 'C' }]) {
  const feed = { title: 'Feed', items };
  const api = {
    vacancies: jest.fn().mockResolvedValue(feed),
    companyFeed: jest.fn().mockResolvedValue(feed),
    feed: jest.fn().mockResolvedValue(feed),
  };
  const out = { print: jest.fn(), printError: jest.fn(), info: jest.fn() };
  return { api, out };
}

describe('VacanciesCommand', () => {
  it('passes filters and prints the items', async () => {
    const { api, out } = mocks();
    const cmd = new VacanciesCommand(api as never, out as never);
    await cmd.run([], { category: 'Python', city: 'Kyiv', search: 'q' });
    expect(api.vacancies).toHaveBeenCalledWith({ category: 'Python', city: 'Kyiv', search: 'q' });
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

describe('CompanyCommand', () => {
  it('fetches the company feed by slug', async () => {
    const { api, out } = mocks();
    const cmd = new CompanyCommand(api as never, out as never);
    await cmd.run(['ukrsibbank'], {});
    expect(api.companyFeed).toHaveBeenCalledWith('ukrsibbank');
    expect(out.print).toHaveBeenCalled();
  });
});

describe('FeedCommand', () => {
  it('fetches an arbitrary feed path', async () => {
    const { api, out } = mocks();
    const cmd = new FeedCommand(api as never, out as never);
    await cmd.run(['/vacancies/feeds/?city=Lviv'], { limit: 1 });
    expect(api.feed).toHaveBeenCalledWith('/vacancies/feeds/?city=Lviv');
    expect(out.print).toHaveBeenCalledWith(
      expect.objectContaining({ count: 1 }),
      { raw: undefined },
    );
  });
});
