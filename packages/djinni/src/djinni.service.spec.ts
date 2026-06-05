import { DjinniService } from './djinni.service';

const SAMPLE_RSS = `<?xml version="1.0"?>
<rss version="2.0"><channel>
  <title>Djinni Jobs</title>
  <item><title>Python Developer</title><link>https://djinni.co/jobs/1/</link></item>
  <item><title>Go Developer</title><link>https://djinni.co/jobs/2/</link></item>
</channel></rss>`;

describe('DjinniService', () => {
  let http: { get: jest.Mock };
  let service: DjinniService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue(SAMPLE_RSS) };
    service = new DjinniService(http as never);
  });

  it('fetches the public feed and parses RSS into items', async () => {
    const feed = await service.vacancies();
    expect(http.get).toHaveBeenCalledWith('/jobs/rss/', {
      primary_keyword: undefined,
      exp_level: undefined,
      location: undefined,
      salary: undefined,
    });
    expect(feed.title).toBe('Djinni Jobs');
    expect(feed.items.map((i) => i.title)).toEqual(['Python Developer', 'Go Developer']);
  });

  it('forwards keyword/exp-level/location/salary filters as query params', async () => {
    await service.vacancies({
      primaryKeyword: 'Python',
      expLevel: '2y',
      location: 'kyiv',
      salary: '3000',
    });
    expect(http.get).toHaveBeenCalledWith('/jobs/rss/', {
      primary_keyword: 'Python',
      exp_level: '2y',
      location: 'kyiv',
      salary: '3000',
    });
  });

  it('fetches an arbitrary feed path via feed()', async () => {
    const feed = await service.feed('/jobs/rss/?primary_keyword=QA');
    expect(http.get).toHaveBeenCalledWith('/jobs/rss/?primary_keyword=QA');
    expect(feed.items.map((i) => i.title)).toEqual(['Python Developer', 'Go Developer']);
  });
});
