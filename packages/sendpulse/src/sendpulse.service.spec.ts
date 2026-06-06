import { ApiError, ConfigError } from '@ua-cli/core';
import { SendpulseService } from './sendpulse.service';

describe('SendpulseService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: SendpulseService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      SENDPULSE_CLIENT_ID: 'cid',
      SENDPULSE_CLIENT_SECRET: 'secret',
    };
    http = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      // First request() (token) returns an access_token; later calls return data.
      request: jest
        .fn()
        .mockResolvedValueOnce({ access_token: 'minted-abc' })
        .mockResolvedValue({ data: [] }),
    };
    service = new SendpulseService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('token() POSTs client_credentials to /oauth/access_token and returns the minted token', async () => {
    const token = await service.token();
    expect(token).toBe('minted-abc');
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'oauth/access_token',
      body: {
        grant_type: 'client_credentials',
        client_id: 'cid',
        client_secret: 'secret',
      },
    });
  });

  it('token() caches the minted token: the signin endpoint is hit once across two calls', async () => {
    const first = await service.token();
    const second = await service.token();
    expect(first).toBe('minted-abc');
    expect(second).toBe('minted-abc');
    // Exactly one request total — the token POST — and no second signin.
    expect(http.request).toHaveBeenCalledTimes(1);
  });

  it('token() throws ConfigError when client credentials are missing', async () => {
    delete process.env.SENDPULSE_CLIENT_ID;
    delete process.env.SENDPULSE_CLIENT_SECRET;
    await expect(service.token()).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('token() throws ApiError when the token endpoint omits access_token', async () => {
    http.request.mockReset();
    http.request.mockResolvedValueOnce({});
    await expect(service.token()).rejects.toBeInstanceOf(ApiError);
  });

  it('balance() mints a token then GETs /balance with the Bearer header', async () => {
    const res = await service.balance();
    expect(res).toEqual({ data: [] });
    // 1st call: token POST. 2nd call: the authenticated GET /balance.
    expect(http.request).toHaveBeenNthCalledWith(1, {
      method: 'POST',
      path: 'oauth/access_token',
      body: {
        grant_type: 'client_credentials',
        client_id: 'cid',
        client_secret: 'secret',
      },
    });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'balance',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('addressBooks() GETs /addressbooks with the Bearer header', async () => {
    await service.addressBooks();
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'addressbooks',
      query: {},
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('sendSms() POSTs phones/body to /sms/send with the Bearer header', async () => {
    await service.sendSms({ phones: ['+380501112233'], body: 'hi' });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'sms/send',
      body: { phones: ['+380501112233'], body: 'hi' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('sendSms() includes the sender only when provided', async () => {
    await service.sendSms({ phones: ['+380501112233'], body: 'hi', sender: 'Brand' });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'POST',
      path: 'sms/send',
      body: { phones: ['+380501112233'], body: 'hi', sender: 'Brand' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('call() sends GET props as query and POST props as body, both authenticated', async () => {
    await service.call('GET', 'addressbooks', { limit: 10 });
    expect(http.request).toHaveBeenNthCalledWith(2, {
      method: 'GET',
      path: 'addressbooks',
      query: { limit: 10 },
      headers: { Authorization: 'Bearer minted-abc' },
    });

    await service.call('POST', 'sms/send', { foo: 'bar' });
    expect(http.request).toHaveBeenNthCalledWith(3, {
      method: 'POST',
      path: 'sms/send',
      body: { foo: 'bar' },
      headers: { Authorization: 'Bearer minted-abc' },
    });
  });

  it('propagates upstream ApiError from the HttpClient unchanged', async () => {
    http.request.mockReset();
    http.request
      .mockResolvedValueOnce({ access_token: 'minted-abc' })
      .mockRejectedValueOnce(
        new ApiError('HTTP 403 forbidden', 403, { error: 'nope' }, { method: 'GET', url: 'x' }),
      );
    await expect(service.balance()).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });
});
