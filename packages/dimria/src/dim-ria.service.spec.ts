import { ConfigError } from '@ua-cli/core';
import { DimRiaService } from './dim-ria.service';

describe('DimRiaService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: DimRiaService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, DIMRIA_API_KEY: 'test-key' };
    delete process.env.AUTORIA_API_KEY;
    http = {
      get: jest.fn().mockResolvedValue({ ok: true }),
      post: jest.fn().mockResolvedValue({ ok: true }),
      put: jest.fn().mockResolvedValue({ ok: true }),
      delete: jest.fn().mockResolvedValue({ ok: true }),
      request: jest.fn().mockResolvedValue({ ok: true }),
    };
    service = new DimRiaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('getInfo requests /dom/info/{id} with api_key in the query', async () => {
    await service.getInfo('12345');
    expect(http.get).toHaveBeenCalledWith('/dom/info/12345', { api_key: 'test-key' });
  });

  it('getInfo URL-encodes the id', async () => {
    await service.getInfo('a/b');
    expect(http.get).toHaveBeenCalledWith('/dom/info/a%2Fb', { api_key: 'test-key' });
  });

  it('search forwards props as query params and adds api_key', async () => {
    await service.search({ category: 1, state_id: 10, page: 0 });
    expect(http.get).toHaveBeenCalledWith('/dom/search', {
      category: 1,
      state_id: 10,
      page: 0,
      api_key: 'test-key',
    });
  });

  it('averagePrice hits /dom/average_price with merged query', async () => {
    await service.averagePrice({ state_id: 10, realty_type: 2 });
    expect(http.get).toHaveBeenCalledWith('/dom/average_price', {
      state_id: 10,
      realty_type: 2,
      api_key: 'test-key',
    });
  });

  it('getStates hits /dom/states with only api_key', async () => {
    await service.getStates();
    expect(http.get).toHaveBeenCalledWith('/dom/states', { api_key: 'test-key' });
  });

  it('getCities hits /dom/cities/{stateId} with api_key', async () => {
    await service.getCities('10');
    expect(http.get).toHaveBeenCalledWith('/dom/cities/10', { api_key: 'test-key' });
  });

  it('falls back to AUTORIA_API_KEY when DIMRIA_API_KEY is unset', async () => {
    delete process.env.DIMRIA_API_KEY;
    process.env.AUTORIA_API_KEY = 'alias-key';
    await service.getStates();
    expect(http.get).toHaveBeenCalledWith('/dom/states', { api_key: 'alias-key' });
  });

  it('throws ConfigError when no api key env var is set', async () => {
    delete process.env.DIMRIA_API_KEY;
    delete process.env.AUTORIA_API_KEY;
    await expect(service.getStates()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call with GET sends props as query params plus api_key', async () => {
    await service.call('GET', '/dom/price', { state_id: 10 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/dom/price',
      query: { state_id: 10, api_key: 'test-key' },
      body: undefined,
    });
  });

  it('call with POST sends props as body and keeps api_key in query only', async () => {
    await service.call('POST', '/dom/some', { name: 'x' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/dom/some',
      query: { api_key: 'test-key' },
      body: { name: 'x' },
    });
  });
});
