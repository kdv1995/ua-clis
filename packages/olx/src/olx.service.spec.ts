import { ApiError, ConfigError } from '@ua-cli/core';
import { OlxService } from './olx.service';
import { OLX_TOKEN_URL } from './constants';

describe('OlxService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: OlxService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, OLX_ACCESS_TOKEN: 'tok-123' };
    http = {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
      request: jest.fn().mockResolvedValue({ data: [] }),
    };
    service = new OlxService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('token() returns OLX_ACCESS_TOKEN directly without calling the token endpoint', async () => {
    const token = await service.token();
    expect(token).toBe('tok-123');
    expect(http.request).not.toHaveBeenCalled();
  });

  it('token() falls back to client_credentials and caches the minted token', async () => {
    delete process.env.OLX_ACCESS_TOKEN;
    process.env.OLX_CLIENT_ID = 'cid';
    process.env.OLX_CLIENT_SECRET = 'secret';
    http.request.mockResolvedValueOnce({ access_token: 'minted-abc' });

    const first = await service.token();
    expect(first).toBe('minted-abc');
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: OLX_TOKEN_URL,
      body: {
        grant_type: 'client_credentials',
        client_id: 'cid',
        client_secret: 'secret',
        scope: 'v2 read write',
      },
    });

    // Second call is served from cache: no second token request.
    http.request.mockClear();
    const second = await service.token();
    expect(second).toBe('minted-abc');
    expect(http.request).not.toHaveBeenCalled();
  });

  it('token() throws ConfigError when client credentials are missing', async () => {
    delete process.env.OLX_ACCESS_TOKEN;
    delete process.env.OLX_CLIENT_ID;
    delete process.env.OLX_CLIENT_SECRET;
    await expect(service.token()).rejects.toBeInstanceOf(ConfigError);
  });

  it('token() throws ApiError when the token endpoint omits access_token', async () => {
    delete process.env.OLX_ACCESS_TOKEN;
    process.env.OLX_CLIENT_ID = 'cid';
    process.env.OLX_CLIENT_SECRET = 'secret';
    http.request.mockResolvedValueOnce({});
    await expect(service.token()).rejects.toBeInstanceOf(ApiError);
  });

  it('getMe issues GET /users/me with Bearer + Version headers', async () => {
    await service.getMe();
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'users/me',
      query: undefined,
      body: undefined,
      headers: { Authorization: 'Bearer tok-123', Version: '2.0' },
    });
  });

  it('getCategoryAttributes targets the category-scoped path', async () => {
    await service.getCategoryAttributes('1234');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', path: 'categories/1234/attributes' }),
    );
  });

  it('listAdverts forwards pagination and filters as query params', async () => {
    await service.listAdverts({ offset: 10, limit: 5, categoryId: 42, status: 'active' });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: 'adverts',
        query: { offset: 10, limit: 5, category_id: 42, status: 'active' },
      }),
    );
  });

  it('createAdvert POSTs the payload as the request body', async () => {
    await service.createAdvert({ title: 'Sofa', category_id: 1 });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        path: 'adverts',
        body: { title: 'Sofa', category_id: 1 },
      }),
    );
  });

  it('updateAdvert PUTs to the id-scoped path with the payload', async () => {
    await service.updateAdvert('99', { price: { value: 100 } });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'PUT',
        path: 'adverts/99',
        body: { price: { value: 100 } },
      }),
    );
  });

  it('deleteAdvert issues DELETE to the id-scoped path', async () => {
    await service.deleteAdvert('99');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'DELETE', path: 'adverts/99' }),
    );
  });

  it('advertCommand POSTs the command body to /adverts/{id}/commands', async () => {
    await service.advertCommand('99', 'activate');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        path: 'adverts/99/commands',
        body: { command: 'activate' },
      }),
    );
  });

  it('sendMessage POSTs the text to the thread messages path', async () => {
    await service.sendMessage('thread-7', 'hello');
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'POST',
        path: 'threads/thread-7/messages',
        body: { text: 'hello' },
      }),
    );
  });

  it('listMessages forwards pagination query for the thread', async () => {
    await service.listMessages('thread-7', { offset: 0, limit: 20 });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        method: 'GET',
        path: 'threads/thread-7/messages',
        query: { offset: 0, limit: 20 },
      }),
    );
  });

  it('getBalance targets the account-balance endpoint', async () => {
    await service.getBalance();
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ method: 'GET', path: 'users/me/account-balance' }),
    );
  });

  it('propagates upstream ApiError from the HttpClient unchanged', async () => {
    http.request.mockRejectedValueOnce(
      new ApiError('HTTP 403 forbidden', 403, { error: 'nope' }, { method: 'GET', url: 'x' }),
    );
    await expect(service.getMe()).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });
});
