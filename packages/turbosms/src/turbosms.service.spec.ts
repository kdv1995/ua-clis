import { ConfigError } from '@ua-cli/core';
import { TurboSmsService } from './turbosms.service';

const AUTH = { Authorization: 'Bearer test-token' };

describe('TurboSmsService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: TurboSmsService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, TURBOSMS_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new TurboSmsService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('send posts recipients and a nested sms object with the Bearer header', async () => {
    await service.send({ recipients: ['380501112233'], sender: 'MyShop', text: 'Hi' });
    expect(http.post).toHaveBeenCalledWith(
      '/message/send',
      { recipients: ['380501112233'], sms: { sender: 'MyShop', text: 'Hi' } },
      AUTH,
    );
  });

  it('send passes every recipient through unchanged', async () => {
    await service.send({ recipients: ['380501112233', '380671234567'], sender: 'S', text: 'Yo' });
    expect(http.post).toHaveBeenCalledWith(
      '/message/send',
      { recipients: ['380501112233', '380671234567'], sms: { sender: 'S', text: 'Yo' } },
      AUTH,
    );
  });

  it('status posts message_ids to the status endpoint with auth', async () => {
    await service.status(['m1', 'm2']);
    expect(http.post).toHaveBeenCalledWith('/message/status', { message_ids: ['m1', 'm2'] }, AUTH);
  });

  it('balance issues an authenticated GET with no query', async () => {
    await service.balance();
    expect(http.get).toHaveBeenCalledWith('/user/balance', undefined, AUTH);
  });

  it('call routes props to the query for GET and to the body for POST', async () => {
    await service.call('GET', '/user/balance', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/user/balance',
      query: { a: 1 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/message/sendmulti', { foo: 'bar' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/message/sendmulti',
      query: undefined,
      body: { foo: 'bar' },
      headers: AUTH,
    });
  });

  it('throws ConfigError (and skips the request) when TURBOSMS_TOKEN is missing', async () => {
    delete process.env.TURBOSMS_TOKEN;
    await expect(service.balance()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('does not send when the token is missing', async () => {
    delete process.env.TURBOSMS_TOKEN;
    await expect(
      service.send({ recipients: ['380501112233'], sender: 'S', text: 'X' }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 401'), { name: 'ApiError', status: 401 });
    http.get.mockRejectedValueOnce(err);
    await expect(service.balance()).rejects.toMatchObject({ name: 'ApiError', status: 401 });
  });
});
