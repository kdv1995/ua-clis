import { ApiError, ConfigError } from '@ua-cli/core';
import { OpendatabotService } from './opendatabot.service';

describe('OpendatabotService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: OpendatabotService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, OPENDATABOT_API_KEY: 'test-key' };
    http = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      request: jest.fn().mockResolvedValue({ ok: true }),
    };
    service = new OpendatabotService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('auto-injects the apiKey query param on every request', async () => {
    await service.getSanctions({ name: 'X' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'sanctions',
      query: { name: 'X', apiKey: 'test-key' },
      body: undefined,
    });
  });

  it('throws ConfigError when the API key env var is missing', async () => {
    delete process.env.OPENDATABOT_API_KEY;
    await expect(service.getCompany('123')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('getCompany builds GET /company/{code} with an encoded code', async () => {
    await service.getCompany('12345678');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', path: 'company/12345678' }),
    );
  });

  it('getCompany URL-encodes the code segment', async () => {
    await service.getCompany('a/b c');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ path: 'company/a%2Fb%20c' }),
    );
  });

  it('search forwards the query string under the `query` param plus apiKey', async () => {
    await service.search('ТОВ Ромашка');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: 'search',
        query: { query: 'ТОВ Ромашка', apiKey: 'test-key' },
      }),
    );
  });

  it('getCourtDecisions forwards arbitrary filters with apiKey', async () => {
    await service.getCourtDecisions({ code: '99', limit: 5 });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: 'court-decisions',
        query: { code: '99', limit: 5, apiKey: 'test-key' },
      }),
    );
  });

  it('createSubscription POSTs the body and keeps apiKey in the query', async () => {
    await service.createSubscription({ type: 'company', code: '123' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'subscriptions',
      query: { apiKey: 'test-key' },
      body: { type: 'company', code: '123' },
    });
  });

  it('deleteSubscription builds DELETE /subscriptions/{id}', async () => {
    await service.deleteSubscription('sub-42');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'DELETE',
        path: 'subscriptions/sub-42',
        query: { apiKey: 'test-key' },
      }),
    );
  });

  it('propagates upstream ApiError from the HttpClient', async () => {
    http.request.mockRejectedValueOnce(
      new ApiError('HTTP 404 from GET /company/000', 404, { error: 'not found' }),
    );
    await expect(service.getCompany('000')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
    });
  });
});
