import { LayboardService } from './layboard.service';

const SAMPLE_RSS = `<?xml version="1.0"?>
<rss version="2.0"><channel>
  <title>Layboard — latest</title>
  <item><title>Welder in Poland</title><link>https://layboard.com/vacancy/1</link></item>
  <item><title>Resume: Driver</title><link>https://layboard.com/resume/2</link></item>
</channel></rss>`;

describe('LayboardService', () => {
  let http: { get: jest.Mock };
  let service: LayboardService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue(SAMPLE_RSS) };
    service = new LayboardService(http as never);
  });

  it('fetches the default /rss feed and parses RSS into items', async () => {
    const feed = await service.latest();
    expect(http.get).toHaveBeenCalledWith('/rss', { type: undefined });
    expect(feed.title).toBe('Layboard — latest');
    expect(feed.items.map((i) => i.title)).toEqual(['Welder in Poland', 'Resume: Driver']);
  });

  it('uses the /ua/rss path for the ua locale', async () => {
    await service.latest({ locale: 'ua' });
    expect(http.get).toHaveBeenCalledWith('/ua/rss', { type: undefined });
  });

  it('forwards the type filter as a query param', async () => {
    await service.latest({ type: 'vacancy' });
    expect(http.get).toHaveBeenCalledWith('/rss', { type: 'vacancy' });
  });

  it('fetches an arbitrary feed path via feed()', async () => {
    await service.feed('/rss?type=vacancy');
    expect(http.get).toHaveBeenCalledWith('/rss?type=vacancy');
  });
});
