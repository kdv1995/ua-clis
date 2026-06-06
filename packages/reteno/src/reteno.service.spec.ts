import { ConfigError } from '@ua-cli/core';
import { RetenoService } from './reteno.service';

const AUTH = { Authorization: 'test-key' };

describe('RetenoService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: RetenoService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, RETENO_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new RetenoService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('updateContact posts the body to /api/v1/contact with the Authorization header', async () => {
    await service.updateContact({ email: 'a@b.com', firstName: 'Ann' });
    expect(http.post).toHaveBeenCalledWith(
      '/api/v1/contact',
      { email: 'a@b.com', firstName: 'Ann' },
      AUTH,
    );
  });

  it('sendEvent posts the payload to /api/v3/event with the Authorization header', async () => {
    await service.sendEvent({ eventTypeKey: 'purchase', externalEventId: 'e1' });
    expect(http.post).toHaveBeenCalledWith(
      '/api/v3/event',
      { eventTypeKey: 'purchase', externalEventId: 'e1' },
      AUTH,
    );
  });

  it('call routes props to the query for GET and to the body for POST, always authenticated', async () => {
    await service.call('GET', '/api/v1/contact', { externalCustomerId: 'c1' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/v1/contact',
      query: { externalCustomerId: 'c1' },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/api/v3/event', { eventTypeKey: 'x' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/api/v3/event',
      query: undefined,
      body: { eventTypeKey: 'x' },
      headers: AUTH,
    });
  });

  it('throws ConfigError (and skips the request) when RETENO_API_KEY is missing', async () => {
    delete process.env.RETENO_API_KEY;
    await expect(service.updateContact({ email: 'a@b.com' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 401'), { name: 'ApiError', status: 401 });
    http.post.mockRejectedValueOnce(err);
    await expect(service.sendEvent({ eventTypeKey: 'x' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    });
  });
});
