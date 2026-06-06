import { ConfigError } from '@ua-cli/core';
import { SatService } from './sat.service';

describe('SatService', () => {
  let http: { get: jest.Mock; post: jest.Mock; put: jest.Mock; delete: jest.Mock; request: jest.Mock };
  let service: SatService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, SAT_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new SatService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('references hits /clients/api/cities with apiKey in the query', async () => {
    await service.references();
    expect(http.get).toHaveBeenCalledWith('/clients/api/cities', { apiKey: 'test-key' });
  });

  it('references merges caller props on top of the auth query', async () => {
    await service.references({ region: 'Київська' });
    expect(http.get).toHaveBeenCalledWith('/clients/api/cities', {
      apiKey: 'test-key',
      region: 'Київська',
    });
  });

  it('tracking hits /clients/api/tracking with apiKey and number in the query', async () => {
    await service.tracking('SAT123');
    expect(http.get).toHaveBeenCalledWith('/clients/api/tracking', {
      apiKey: 'test-key',
      number: 'SAT123',
    });
  });

  it('calculate POSTs to /clients/api/calculate with apiKey injected into the body', async () => {
    await service.calculate({ cityFrom: 'Київ', weight: 2 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/clients/api/calculate',
      body: { apiKey: 'test-key', cityFrom: 'Київ', weight: 2 },
    });
  });

  it('createWaybill POSTs to /clients/api/waybill with apiKey injected into the body', async () => {
    await service.createWaybill({ recipient: 'X' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/clients/api/waybill',
      body: { apiKey: 'test-key', recipient: 'X' },
    });
  });

  it('throws ConfigError when the API key env var is missing', async () => {
    delete process.env.SAT_API_KEY;
    await expect(service.references()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call sends props as query for GET with apiKey in the query (no body)', async () => {
    await service.call('GET', '/clients/api/cities', { region: 'Львівська' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/clients/api/cities',
      query: { apiKey: 'test-key', region: 'Львівська' },
      body: undefined,
    });
  });

  it('call sends props as body for POST with apiKey in the body (no query)', async () => {
    await service.call('POST', '/clients/api/calculate', { weight: 5 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/clients/api/calculate',
      query: undefined,
      body: { apiKey: 'test-key', weight: 5 },
    });
  });

  it('call sends props as query for DELETE with apiKey in the query', async () => {
    await service.call('DELETE', '/clients/api/waybill', { id: '7' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/clients/api/waybill',
      query: { apiKey: 'test-key', id: '7' },
      body: undefined,
    });
  });
});
