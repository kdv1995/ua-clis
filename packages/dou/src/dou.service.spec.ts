import { DouService } from './dou.service';

const SAMPLE_RSS = `<?xml version="1.0"?>
<rss version="2.0"><channel>
  <title>Вакансії на DOU.ua</title>
  <item><title>Python Dev</title><link>https://jobs.dou.ua/vacancies/1/</link></item>
  <item><title>Go Dev</title><link>https://jobs.dou.ua/vacancies/2/</link></item>
</channel></rss>`;

describe('DouService', () => {
  let http: { get: jest.Mock };
  let service: DouService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue(SAMPLE_RSS) };
    service = new DouService(http as never);
  });

  it('fetches the general feed and parses RSS into items', async () => {
    const feed = await service.vacancies();
    expect(http.get).toHaveBeenCalledWith('/vacancies/feeds/', {
      category: undefined,
      city: undefined,
      search: undefined,
    });
    expect(feed.title).toBe('Вакансії на DOU.ua');
    expect(feed.items.map((i) => i.title)).toEqual(['Python Dev', 'Go Dev']);
  });

  it('forwards category/city/search filters as query params', async () => {
    await service.vacancies({ category: 'Python', city: 'Kyiv', search: 'senior' });
    expect(http.get).toHaveBeenCalledWith('/vacancies/feeds/', {
      category: 'Python',
      city: 'Kyiv',
      search: 'senior',
    });
  });

  it('builds a per-company feed path and url-encodes the slug', async () => {
    await service.companyFeed('ukr sib');
    expect(http.get).toHaveBeenCalledWith('/vacancies/ukr%20sib/feeds/');
  });

  it('fetches an arbitrary feed path via feed()', async () => {
    await service.feed('/vacancies/feeds/?category=QA');
    expect(http.get).toHaveBeenCalledWith('/vacancies/feeds/?category=QA');
  });
});
