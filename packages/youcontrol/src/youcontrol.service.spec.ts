import { ApiError, ConfigError } from '@ua-cli/core';
import { YouControlService } from './youcontrol.service';

describe('YouControlService', () => {
  let http: { get: jest.Mock; post: jest.Mock; put: jest.Mock; delete: jest.Mock; request: jest.Mock };
  let service: YouControlService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, YOUCONTROL_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new YouControlService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('company() GETs /company/{code} with the Authorization header and apiKey query', async () => {
    await service.company('12345678');
    expect(http.get).toHaveBeenCalledWith(
      'company/12345678',
      { apiKey: 'test-key' },
      { Authorization: 'test-key' },
    );
  });

  it('company() url-encodes the code argument', async () => {
    await service.company('A/B 1');
    expect(http.get).toHaveBeenCalledWith(
      'company/A%2FB%201',
      expect.objectContaining({ apiKey: 'test-key' }),
      expect.objectContaining({ Authorization: 'test-key' }),
    );
  });

  it('search() GETs /search forwarding the query and auth', async () => {
    await service.search('rozetka');
    expect(http.get).toHaveBeenCalledWith(
      'search',
      { query: 'rozetka', apiKey: 'test-key' },
      { Authorization: 'test-key' },
    );
  });

  it('request() sends a GET with params merged into the query plus auth', async () => {
    await service.request('get', 'company/1/finance', { year: 2024 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'company/1/finance',
      query: { year: 2024, apiKey: 'test-key' },
      body: undefined,
      headers: { Authorization: 'test-key' },
    });
  });

  it('request() uppercases the method and sends a POST body without leaking params into the query', async () => {
    await service.request('post', 'export', { type: 'pdf' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'export',
      query: { apiKey: 'test-key' },
      body: { type: 'pdf' },
      headers: { Authorization: 'test-key' },
    });
  });

  it('throws ConfigError when the API key env var is missing (company)', async () => {
    delete process.env.YOUCONTROL_API_KEY;
    await expect(service.company('123')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('throws ConfigError when the API key env var is missing (search)', async () => {
    delete process.env.YOUCONTROL_API_KEY;
    await expect(service.search('x')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('throws ConfigError when the API key env var is missing (generic request)', async () => {
    delete process.env.YOUCONTROL_API_KEY;
    await expect(service.request('GET', 'company/1')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('propagates upstream ApiError from the HTTP layer (no swallowing)', async () => {
    http.get.mockRejectedValueOnce(
      new ApiError('HTTP 403 from GET company/1', 403, { error: 'forbidden' }, {
        method: 'GET',
        url: 'company/1',
      }),
    );
    await expect(service.company('1')).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });
});
