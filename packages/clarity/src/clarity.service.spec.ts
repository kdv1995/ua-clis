import { ApiError, ConfigError } from '@ua-cli/core';
import { ClarityService } from './clarity.service';

describe('ClarityService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: ClarityService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, CLARITY_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({ ok: true }),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      request: jest.fn(),
    };
    service = new ClarityService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('company GETs /edr/{code} with the key in header and query', async () => {
    await service.company('12345678');
    expect(http.get).toHaveBeenCalledWith(
      'edr/12345678',
      { key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('company URL-encodes the EDR code', async () => {
    await service.company('12 34/56');
    expect(http.get).toHaveBeenCalledWith(
      'edr/12%2034%2F56',
      { key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('method GETs the root path with method, params, and key (header + query)', async () => {
    await service.method('tender.ids', { region: 'Kyiv', limit: 10 });
    expect(http.get).toHaveBeenCalledWith(
      '',
      { method: 'tender.ids', region: 'Kyiv', limit: '10', key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('method serializes object/array params as JSON strings and drops null/undefined', async () => {
    await service.method('edr.info', { ids: ['a', 'b'], skip: null, miss: undefined });
    expect(http.get).toHaveBeenCalledWith(
      '',
      { method: 'edr.info', ids: '["a","b"]', key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('method works with no params', async () => {
    await service.method('common.regions');
    expect(http.get).toHaveBeenCalledWith(
      '',
      { method: 'common.regions', key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('call GETs an arbitrary path with params and key (header + query)', async () => {
    await service.call('tender/list', { page: 2 });
    expect(http.get).toHaveBeenCalledWith(
      'tender/list',
      { page: '2', key: 'test-key' },
      { 'Api-Key': 'test-key' },
    );
  });

  it('throws ConfigError when the API key env var is missing (before any request)', async () => {
    delete process.env.CLARITY_API_KEY;
    await expect(service.company('1')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('propagates upstream ApiError from the HTTP client unchanged', async () => {
    const upstream = new ApiError('HTTP 404', 404, { error: 'not found' }, {
      method: 'GET',
      url: 'edr/1',
    });
    http.get.mockRejectedValueOnce(upstream);
    await expect(service.company('1')).rejects.toBe(upstream);
  });
});
