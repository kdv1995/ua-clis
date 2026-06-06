import { ApiError, ConfigError } from '@ua-cli/core';
import { CheckboxService } from './checkbox.service';

/** Headers sent on every request once login + licence are configured. */
const BASE = { 'X-Client-Name': 'ua-cli/0.1', 'X-License-Key': 'lic-key' };
/** Authenticated headers when CHECKBOX_TOKEN=env-tok is set. */
const AUTH = { ...BASE, Authorization: 'Bearer env-tok' };

describe('CheckboxService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: CheckboxService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      CHECKBOX_LOGIN: 'cashier@example.com',
      CHECKBOX_PASSWORD: 'secret',
      CHECKBOX_LICENSE_KEY: 'lic-key',
    };
    delete process.env.CHECKBOX_TOKEN;
    delete process.env.CHECKBOX_PIN;
    delete process.env.CHECKBOX_CLIENT_NAME;
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({ access_token: 'tok-123' }),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new CheckboxService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('signin posts login + password with the client + licence headers', async () => {
    await service.signin();
    expect(http.post).toHaveBeenCalledWith(
      '/api/v1/cashier/signin',
      { login: 'cashier@example.com', password: 'secret' },
      BASE,
    );
  });

  it('signin returns and caches the access_token (token() reuses it)', async () => {
    const token = await service.signin();
    expect(token).toBe('tok-123');
    http.post.mockClear();
    await expect(service.token()).resolves.toBe('tok-123');
    expect(http.post).not.toHaveBeenCalled();
  });

  it('signin uses signinPinCode with pin_code when CHECKBOX_PIN is set', async () => {
    process.env.CHECKBOX_PIN = '0000';
    await service.signin();
    expect(http.post).toHaveBeenCalledWith(
      '/api/v1/cashier/signinPinCode',
      { pin_code: '0000' },
      BASE,
    );
  });

  it('signin throws ApiError when no access_token is returned', async () => {
    http.post.mockResolvedValueOnce({});
    await expect(service.signin()).rejects.toBeInstanceOf(ApiError);
  });

  it('signin throws ConfigError (async rejection) when login/password env is missing', async () => {
    delete process.env.CHECKBOX_LOGIN;
    await expect(service.signin()).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('requests throw ConfigError (async rejection) when CHECKBOX_LICENSE_KEY is missing', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    delete process.env.CHECKBOX_LICENSE_KEY;
    await expect(service.me()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('token prefers CHECKBOX_TOKEN env over signin', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await expect(service.token()).resolves.toBe('env-tok');
    expect(http.post).not.toHaveBeenCalled();
  });

  it('me sends the Bearer + client + licence headers to /api/v1/cashier/me', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await service.me();
    expect(http.get).toHaveBeenCalledWith('/api/v1/cashier/me', undefined, AUTH);
  });

  it('me applies the Bearer header from a mocked signin when no env token is set', async () => {
    jest.spyOn(service, 'signin').mockResolvedValue('tok-abc');
    await service.me();
    expect(http.get).toHaveBeenCalledWith('/api/v1/cashier/me', undefined, {
      ...BASE,
      Authorization: 'Bearer tok-abc',
    });
  });

  it('shifts GETs /api/v1/shifts with props as the query and auth headers', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await service.shifts({ limit: 5 });
    expect(http.get).toHaveBeenCalledWith('/api/v1/shifts', { limit: 5 }, AUTH);
  });

  it('openShift POSTs the body to /api/v1/shifts with auth headers', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await service.openShift({ id: 'x' });
    expect(http.post).toHaveBeenCalledWith('/api/v1/shifts', { id: 'x' }, AUTH);
  });

  it('sellReceipt POSTs the body to /api/v1/receipts/sell with auth headers', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    const body = { goods: [{ good: { code: '1', price: 100 }, quantity: 1000 }] };
    await service.sellReceipt(body);
    expect(http.post).toHaveBeenCalledWith('/api/v1/receipts/sell', body, AUTH);
  });

  it('receipts and reports GET their endpoints with props as the query', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await service.receipts({ limit: 1 });
    expect(http.get).toHaveBeenCalledWith('/api/v1/receipts', { limit: 1 }, AUTH);
    await service.reports();
    expect(http.get).toHaveBeenLastCalledWith('/api/v1/reports', {}, AUTH);
  });

  it('call routes props to the query for GET and to the body for POST, authenticated', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    await service.call('GET', '/api/v1/shifts', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/v1/shifts',
      query: { a: 1 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/api/v1/receipts/sell', { foo: 'bar' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/api/v1/receipts/sell',
      query: undefined,
      body: { foo: 'bar' },
      headers: AUTH,
    });
  });

  it('honours CHECKBOX_CLIENT_NAME override in the X-Client-Name header', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    process.env.CHECKBOX_CLIENT_NAME = 'my-app/2';
    await service.me();
    expect(http.get).toHaveBeenCalledWith('/api/v1/cashier/me', undefined, {
      'X-Client-Name': 'my-app/2',
      'X-License-Key': 'lic-key',
      Authorization: 'Bearer env-tok',
    });
  });

  it('propagates upstream ApiError from the http client', async () => {
    process.env.CHECKBOX_TOKEN = 'env-tok';
    http.get.mockRejectedValueOnce(new ApiError('HTTP 404', 404, undefined));
    await expect(service.me()).rejects.toMatchObject({ name: 'ApiError', status: 404 });
  });
});
