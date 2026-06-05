import { ConfigError } from '@ua-cli/core';
import { CareerjetService } from './careerjet.service';

describe('CareerjetService', () => {
  let http: { get: jest.Mock };
  let service: CareerjetService;
  const original = process.env;
  const key = 'test-key';
  const expectedAuth = `Basic ${Buffer.from(`${key}:`).toString('base64')}`;

  beforeEach(() => {
    process.env = { ...original, CAREERJET_API_KEY: key };
    http = { get: jest.fn().mockResolvedValue({ jobs: [] }) };
    service = new CareerjetService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('search hits /v4/query with the default locale_code uk_UA', async () => {
    await service.search({ keywords: 'developer' });
    expect(http.get).toHaveBeenCalledWith(
      '/v4/query',
      expect.objectContaining({ keywords: 'developer', locale_code: 'uk_UA' }),
      expect.any(Object),
    );
  });

  it('search forwards location, paging and sort and overrides the locale', async () => {
    await service.search({
      keywords: 'qa',
      location: 'Kyiv',
      page: 2,
      pagesize: 10,
      sort: 'date',
      localeCode: 'en_GB',
    });
    expect(http.get).toHaveBeenCalledWith(
      '/v4/query',
      expect.objectContaining({
        keywords: 'qa',
        location: 'Kyiv',
        page: 2,
        pagesize: 10,
        sort: 'date',
        locale_code: 'en_GB',
      }),
      expect.any(Object),
    );
  });

  it('sends an HTTP Basic Authorization header of base64(key + ":")', async () => {
    await service.search({ keywords: 'dev' });
    const headers = http.get.mock.calls[0][2] as Record<string, string>;
    expect(headers.Authorization).toBe(expectedAuth);
  });

  it('call forwards the path and props as the query with auth headers', async () => {
    await service.call('/v4/query', { keywords: 'eng', page: 1 });
    expect(http.get).toHaveBeenCalledWith(
      '/v4/query',
      { keywords: 'eng', page: 1 },
      { Authorization: expectedAuth },
    );
  });

  it('rejects with ConfigError when CAREERJET_API_KEY is missing', async () => {
    delete process.env.CAREERJET_API_KEY;
    await expect(service.search({ keywords: 'x' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('rejects from call() too when the API key env var is missing', async () => {
    delete process.env.CAREERJET_API_KEY;
    await expect(service.call('/v4/query')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });
});
