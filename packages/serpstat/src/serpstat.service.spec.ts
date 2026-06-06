import { ApiError, ConfigError } from '@ua-cli/core';
import { SerpstatService } from './serpstat.service';

describe('SerpstatService', () => {
  let http: { request: jest.Mock; post: jest.Mock };
  let service: SerpstatService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, SERPSTAT_TOKEN: 'test-token' };
    http = {
      request: jest.fn().mockResolvedValue({ id: '1', result: { ok: true } }),
      post: jest.fn(),
    };
    service = new SerpstatService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('posts a JSON-RPC 2.0 body {id,method,params} to /v4 with the token as a query param', async () => {
    await service.rpc('SomeProcedure.getThing', { foo: 'bar' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/v4',
      query: { token: 'test-token' },
      body: { id: '1', method: 'SomeProcedure.getThing', params: { foo: 'bar' } },
    });
    expect(http.post).not.toHaveBeenCalled();
  });

  it('returns the JSON-RPC result member on success', async () => {
    http.request.mockResolvedValueOnce({ id: '1', result: { hits: 42 } });
    await expect(service.rpc('X.y')).resolves.toEqual({ hits: 42 });
  });

  it('throws ConfigError when SERPSTAT_TOKEN is missing (lazy, before any request)', async () => {
    delete process.env.SERPSTAT_TOKEN;
    await expect(service.rpc('X.y')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('throws ApiError with the JSON-RPC error message when the response carries an error', async () => {
    http.request.mockResolvedValueOnce({
      id: '1',
      error: { code: 32, message: 'Invalid token' },
    });
    await expect(service.rpc('X.y')).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: 'Invalid token',
    });
  });

  it('domainKeywords calls the right RPC method and defaults se to g_ua', async () => {
    await service.domainKeywords({ domain: 'example.com' });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        query: { token: 'test-token' },
        body: {
          id: '1',
          method: 'SerpstatDomainProcedure.getDomainKeywords',
          params: { domain: 'example.com', se: 'g_ua' },
        },
      }),
    );
  });

  it('domainsInfo forwards the domains array and an explicit se override', async () => {
    await service.domainsInfo({ domains: ['a.com', 'b.com'], se: 'g_us' });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        body: {
          id: '1',
          method: 'SerpstatDomainProcedure.getDomainsInfo',
          params: { domains: ['a.com', 'b.com'], se: 'g_us' },
        },
      }),
    );
  });

  it('surfaces ApiError instances (not a generic throw) so exit codes stay correct', async () => {
    http.request.mockResolvedValueOnce({ id: '1', error: { code: 1, message: 'boom' } });
    await expect(service.rpc('X.y')).rejects.toBeInstanceOf(ApiError);
  });
});
