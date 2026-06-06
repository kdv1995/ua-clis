import { ConfigError } from '@ua-cli/core';
import { SmsClubService } from './smsclub.service';

const AUTH = { Authorization: 'Bearer test-token' };

describe('SmsClubService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: SmsClubService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, SMSCLUB_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new SmsClubService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('send posts mapped phone/message/src_addr with the Bearer auth header', async () => {
    await service.send({ phones: ['380501112233', '380504445566'], message: 'hi', from: 'BRAND' });
    expect(http.post).toHaveBeenCalledWith(
      '/v1/sms/send',
      { phone: ['380501112233', '380504445566'], message: 'hi', src_addr: 'BRAND' },
      AUTH,
    );
  });

  it('status posts id_sms array to the status endpoint with auth', async () => {
    await service.status(['111', '222']);
    expect(http.post).toHaveBeenCalledWith('/v1/sms/status', { id_sms: ['111', '222'] }, AUTH);
  });

  it('balance posts an empty body to the balance endpoint with auth', async () => {
    await service.balance();
    expect(http.post).toHaveBeenCalledWith('/v1/sms/balance', {}, AUTH);
  });

  it('originators posts an empty body to the originator endpoint with auth', async () => {
    await service.originators();
    expect(http.post).toHaveBeenCalledWith('/v1/sms/originator', {}, AUTH);
  });

  it('call routes props to the body for POST and to the query for GET', async () => {
    await service.call('POST', '/v1/sms/balance', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/v1/sms/balance',
      query: undefined,
      body: { a: 1 },
      headers: AUTH,
    });
    await service.call('GET', '/v1/sms/anything', { b: 2 });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'GET',
      path: '/v1/sms/anything',
      query: { b: 2 },
      body: undefined,
      headers: AUTH,
    });
  });

  it('throws ConfigError (and skips the request) when SMSCLUB_TOKEN is missing', async () => {
    delete process.env.SMSCLUB_TOKEN;
    await expect(service.balance()).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 401'), { name: 'ApiError', status: 401 });
    http.post.mockRejectedValueOnce(err);
    await expect(service.balance()).rejects.toMatchObject({ name: 'ApiError', status: 401 });
  });
});
