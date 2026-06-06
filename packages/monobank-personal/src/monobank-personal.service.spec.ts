import { ConfigError } from '@ua-cli/core';
import { MonobankPersonalService } from './monobank-personal.service';

const AUTH = { 'X-Token': 'test-token' };

describe('MonobankPersonalService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: MonobankPersonalService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, MONOBANK_PERSONAL_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new MonobankPersonalService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('clientInfo issues an authenticated GET to /personal/client-info', async () => {
    await service.clientInfo();
    expect(http.get).toHaveBeenCalledWith('/personal/client-info', undefined, AUTH);
  });

  it('statement interpolates and encodes account/from/to into the path with auth', async () => {
    await service.statement('0', 1700000000, 1700100000);
    expect(http.get).toHaveBeenCalledWith(
      '/personal/statement/0/1700000000/1700100000',
      undefined,
      AUTH,
    );
  });

  it('statement URL-encodes a non-trivial account id', async () => {
    await service.statement('acc/1', 1, 2);
    expect(http.get).toHaveBeenCalledWith('/personal/statement/acc%2F1/1/2', undefined, AUTH);
  });

  it('currency calls the PUBLIC /bank/currency endpoint WITHOUT the X-Token header', async () => {
    await service.currency();
    expect(http.get).toHaveBeenCalledWith('/bank/currency');
    // Defensive: it must not send auth headers as a third argument.
    expect(http.get).toHaveBeenCalledTimes(1);
    expect(http.get.mock.calls[0]).toHaveLength(1);
  });

  it('setWebhook posts the webHookUrl with auth', async () => {
    await service.setWebhook('https://shop/hook');
    expect(http.post).toHaveBeenCalledWith(
      '/personal/webhook',
      { webHookUrl: 'https://shop/hook' },
      AUTH,
    );
  });

  it('call routes props to the query for GET and to the body for POST', async () => {
    await service.call('GET', '/personal/client-info', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/personal/client-info',
      query: { a: 1 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/personal/webhook', { webHookUrl: 'https://x' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/personal/webhook',
      query: undefined,
      body: { webHookUrl: 'https://x' },
      headers: AUTH,
    });
  });

  it('call routes props to the query for DELETE and to the body for PUT', async () => {
    await service.call('DELETE', '/personal/x', { id: 7 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/personal/x',
      query: { id: 7 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('PUT', '/personal/x', { v: 1 });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'PUT',
      path: '/personal/x',
      query: undefined,
      body: { v: 1 },
      headers: AUTH,
    });
  });

  it('call rejects an unsupported method with ConfigError before issuing a request', async () => {
    await expect(service.call('PATCH' as never, '/personal/x', {})).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(http.request).not.toHaveBeenCalled();
  });

  it('throws ConfigError (and skips the request) when MONOBANK_PERSONAL_TOKEN is missing', async () => {
    delete process.env.MONOBANK_PERSONAL_TOKEN;
    await expect(service.clientInfo()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('currency still works when the token is missing (public endpoint)', async () => {
    delete process.env.MONOBANK_PERSONAL_TOKEN;
    await expect(service.currency()).resolves.toBeDefined();
    expect(http.get).toHaveBeenCalledWith('/bank/currency');
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 403'), { name: 'ApiError', status: 403 });
    http.get.mockRejectedValueOnce(err);
    await expect(service.clientInfo()).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });
});
