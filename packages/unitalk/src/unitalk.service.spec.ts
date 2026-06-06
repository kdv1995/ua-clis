import { ConfigError } from '@ua-cli/core';
import { UnitalkService } from './unitalk.service';

const AUTH = { Authorization: 'Bearer test-key' };

describe('UnitalkService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: UnitalkService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, UNITALK_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new UnitalkService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('callDirect posts the body to /phones/directCall with the Bearer header', async () => {
    await service.callDirect({ from: '0445000000', to: '0671234567' });
    expect(http.post).toHaveBeenCalledWith(
      '/phones/directCall',
      { from: '0445000000', to: '0671234567' },
      AUTH,
    );
  });

  it('analytics posts the filters to /calls/analytics/create with the Bearer header', async () => {
    await service.analytics({ dateFrom: '2026-01-01', dateTo: '2026-01-31' });
    expect(http.post).toHaveBeenCalledWith(
      '/calls/analytics/create',
      { dateFrom: '2026-01-01', dateTo: '2026-01-31' },
      AUTH,
    );
  });

  it('tts posts the text body to /audio/tts with the Bearer header', async () => {
    await service.tts({ text: 'Привіт', ssml: false });
    expect(http.post).toHaveBeenCalledWith('/audio/tts', { text: 'Привіт', ssml: false }, AUTH);
  });

  it('call routes props to the query for GET and to the body for POST', async () => {
    await service.call('GET', '/calls/history', { limit: 10 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/calls/history',
      query: { limit: 10 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/calls/history', { dateFrom: '2026-01-01' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/calls/history',
      query: undefined,
      body: { dateFrom: '2026-01-01' },
      headers: AUTH,
    });
  });

  it('call routes DELETE props to the query', async () => {
    await service.call('DELETE', '/phones/9', { reason: 'cleanup' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'DELETE',
      path: '/phones/9',
      query: { reason: 'cleanup' },
      body: undefined,
      headers: AUTH,
    });
  });

  it('throws ConfigError (and skips the request) when UNITALK_API_KEY is missing', async () => {
    delete process.env.UNITALK_API_KEY;
    await expect(service.callDirect({ to: '0671234567' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 429'), { name: 'ApiError', status: 429 });
    http.post.mockRejectedValueOnce(err);
    await expect(service.tts({ text: 'x' })).rejects.toMatchObject({ name: 'ApiError', status: 429 });
  });
});
