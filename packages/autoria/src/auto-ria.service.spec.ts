import { ConfigError } from '@ua-cli/core';
import { AutoRiaService } from './auto-ria.service';

describe('AutoRiaService', () => {
  let http: { get: jest.Mock; post: jest.Mock; put: jest.Mock; delete: jest.Mock; request: jest.Mock };
  let service: AutoRiaService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, AUTORIA_API_KEY: 'test-key' };
    delete process.env.AUTORIA_USER_ID;
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new AutoRiaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('getInfo hits /auto/info with api_key and auto_id in the query', async () => {
    await service.getInfo('123');
    expect(http.get).toHaveBeenCalledWith('/auto/info', {
      api_key: 'test-key',
      auto_id: '123',
    });
  });

  it('omits user_id when AUTORIA_USER_ID is unset', async () => {
    await service.getCategories();
    expect(http.get).toHaveBeenCalledWith('/auto/categories', { api_key: 'test-key' });
    const query = http.get.mock.calls[0][1] as Record<string, unknown>;
    expect(query).not.toHaveProperty('user_id');
  });

  it('attaches user_id to the query when AUTORIA_USER_ID is set', async () => {
    process.env.AUTORIA_USER_ID = 'u-7';
    await service.getAd('555');
    expect(http.get).toHaveBeenCalledWith('/auto/used/autos/555', {
      api_key: 'test-key',
      user_id: 'u-7',
    });
  });

  it('getAdOptions builds the nested options path', async () => {
    await service.getAdOptions('555');
    expect(http.get).toHaveBeenCalledWith('/auto/used/autos/555/options', {
      api_key: 'test-key',
    });
  });

  it('throws ConfigError when the API key env var is missing', async () => {
    delete process.env.AUTORIA_API_KEY;
    expect(() => service.getCategories()).toThrow(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('getByVin POSTs the body with credentials in the query', async () => {
    const body = { langId: 4, period: 1, params: { omniId: 'x' } };
    await service.getByVin(body);
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/auto/params/by/vin-code/',
      query: { api_key: 'test-key' },
      body,
    });
  });

  it('getAveragePrice POSTs to the statistic endpoint with the body', async () => {
    const body = { langId: 4, period: 1, params: { categoryId: 1 } };
    await service.getAveragePrice(body);
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/auto/statistic-avarage-price/',
      query: { api_key: 'test-key' },
      body,
    });
  });

  it('search merges caller params on top of the auth query', async () => {
    await service.search({ category_id: 1, page: 0 });
    expect(http.get).toHaveBeenCalledWith('/auto/search', {
      api_key: 'test-key',
      category_id: 1,
      page: 0,
    });
  });

  it('getModels builds the category/mark models path', async () => {
    await service.getModels('1', '79');
    expect(http.get).toHaveBeenCalledWith('/auto/categories/1/marks/79/models', {
      api_key: 'test-key',
    });
  });

  it('call sends props as query for GET (with credentials)', async () => {
    await service.call('GET', '/auto/info', { auto_id: '9' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/auto/info',
      query: { api_key: 'test-key', auto_id: '9' },
      body: undefined,
    });
  });

  it('call sends props as body for POST (credentials stay in query)', async () => {
    await service.call('POST', '/auto/params/by/vin-code/', { langId: 4 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/auto/params/by/vin-code/',
      query: { api_key: 'test-key' },
      body: { langId: 4 },
    });
  });
});
