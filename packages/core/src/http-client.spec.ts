import { HttpClient } from './http-client';
import { ApiError } from './errors';

/** Build a minimal fetch Response stand-in. */
function makeResponse(
  body: string,
  init: { status?: number; contentType?: string } = {},
): Response {
  const status = init.status ?? 200;
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (h: string) => (h.toLowerCase() === 'content-type' ? init.contentType ?? 'application/json' : null) },
    text: async () => body,
  } as unknown as Response;
}

describe('HttpClient', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('buildUrl', () => {
    const client = new HttpClient({ baseUrl: 'https://api.example.com/' });

    it('joins base and path without double slashes', () => {
      expect(client.buildUrl('/v1/orders')).toBe('https://api.example.com/v1/orders');
      expect(client.buildUrl('v1/orders')).toBe('https://api.example.com/v1/orders');
    });

    it('appends and url-encodes query params', () => {
      const url = client.buildUrl('/search', { q: 'iphone 15', page: 2, active: true });
      expect(url).toBe('https://api.example.com/search?q=iphone+15&page=2&active=true');
    });

    it('skips undefined and null query values', () => {
      const url = client.buildUrl('/search', { a: 1, b: undefined, c: null });
      expect(url).toBe('https://api.example.com/search?a=1');
    });

    it('expands array query values into repeated keys', () => {
      const url = client.buildUrl('/search', { id: [1, 2, 3] });
      expect(url).toBe('https://api.example.com/search?id=1&id=2&id=3');
    });

    it('passes through absolute URLs in the path', () => {
      expect(client.buildUrl('https://other.test/x')).toBe('https://other.test/x');
    });
  });

  describe('request', () => {
    it('parses a JSON GET response', async () => {
      fetchMock.mockResolvedValueOnce(makeResponse(JSON.stringify({ ok: 1 })));
      const client = new HttpClient({ baseUrl: 'https://api.example.com' });
      const result = await client.get<{ ok: number }>('/ping');
      expect(result).toEqual({ ok: 1 });
      expect(fetchMock).toHaveBeenCalledWith(
        'https://api.example.com/ping',
        expect.objectContaining({ method: 'GET' }),
      );
    });

    it('serializes a JSON body and sets Content-Type on POST', async () => {
      fetchMock.mockResolvedValueOnce(makeResponse(JSON.stringify({ id: 5 })));
      const client = new HttpClient({ baseUrl: 'https://api.example.com' });
      await client.post('/orders', { name: 'x' });
      const [, init] = fetchMock.mock.calls[0];
      expect(init.body).toBe(JSON.stringify({ name: 'x' }));
      expect(init.headers['Content-Type']).toBe('application/json');
    });

    it('merges default and per-request headers', async () => {
      fetchMock.mockResolvedValueOnce(makeResponse('{}'));
      const client = new HttpClient({
        baseUrl: 'https://api.example.com',
        defaultHeaders: { 'X-Token': 'abc' },
      });
      await client.get('/me', undefined, { 'X-Trace': '1' });
      const [, init] = fetchMock.mock.calls[0];
      expect(init.headers).toMatchObject({ 'X-Token': 'abc', 'X-Trace': '1' });
    });

    it('throws ApiError with status and parsed body on 4xx', async () => {
      fetchMock.mockResolvedValueOnce(
        makeResponse(JSON.stringify({ message: 'nope' }), { status: 403 }),
      );
      const client = new HttpClient({ baseUrl: 'https://api.example.com', retries: 0 });
      await expect(client.get('/secret')).rejects.toMatchObject({
        name: 'ApiError',
        status: 403,
        body: { message: 'nope' },
      });
    });

    it('does not retry 4xx errors', async () => {
      fetchMock.mockResolvedValue(makeResponse('{"message":"bad"}', { status: 400 }));
      const client = new HttpClient({ baseUrl: 'https://api.example.com', retries: 3 });
      await expect(client.get('/x')).rejects.toBeInstanceOf(ApiError);
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it('retries 5xx then succeeds', async () => {
      fetchMock
        .mockResolvedValueOnce(makeResponse('err', { status: 503 }))
        .mockResolvedValueOnce(makeResponse(JSON.stringify({ ok: true })));
      const client = new HttpClient({
        baseUrl: 'https://api.example.com',
        retries: 2,
        retryBackoffMs: 1,
      });
      const result = await client.get('/flaky');
      expect(result).toEqual({ ok: true });
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });

    it('retries on 429 up to the limit then throws', async () => {
      fetchMock.mockResolvedValue(makeResponse('slow down', { status: 429 }));
      const client = new HttpClient({
        baseUrl: 'https://api.example.com',
        retries: 2,
        retryBackoffMs: 1,
      });
      await expect(client.get('/rl')).rejects.toMatchObject({ status: 429 });
      expect(fetchMock).toHaveBeenCalledTimes(3); // initial + 2 retries
    });

    it('wraps network errors in ApiError with status 0', async () => {
      fetchMock.mockRejectedValue(new Error('ECONNREFUSED'));
      const client = new HttpClient({
        baseUrl: 'https://api.example.com',
        retries: 0,
        retryBackoffMs: 1,
      });
      await expect(client.get('/down')).rejects.toMatchObject({
        name: 'ApiError',
        status: 0,
      });
    });

    it('sends a raw (form-encoded) body untouched', async () => {
      fetchMock.mockResolvedValueOnce(makeResponse('{}'));
      const client = new HttpClient({ baseUrl: 'https://api.example.com' });
      await client.request({
        method: 'POST',
        path: '/form',
        rawBody: 'data=abc&signature=xyz',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      const [, init] = fetchMock.mock.calls[0];
      expect(init.body).toBe('data=abc&signature=xyz');
    });
  });
});
