import { ApiError, ConfigError } from '@ua-cli/core';
import { RozetkaService } from './rozetka.service';

describe('RozetkaService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: RozetkaService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      ROZETKA_USERNAME: 'seller@example.com',
      ROZETKA_PASSWORD: 'secret',
    };
    delete process.env.ROZETKA_TOKEN;
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({ access_token: 'tok-123' }),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new RozetkaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('login base64-encodes the password in the request body', async () => {
    await service.login();
    expect(http.post).toHaveBeenCalledWith('sites', {
      username: 'seller@example.com',
      password: Buffer.from('secret').toString('base64'),
    });
    // Sanity: the base64 is not the plaintext.
    expect(http.post.mock.calls[0][1].password).not.toBe('secret');
    expect(http.post.mock.calls[0][1].password).toBe('c2VjcmV0');
  });

  it('login returns and caches the access_token', async () => {
    const token = await service.login();
    expect(token).toBe('tok-123');
    // Subsequent token() resolves from cache without another login POST.
    http.post.mockClear();
    await expect(service.token()).resolves.toBe('tok-123');
    expect(http.post).not.toHaveBeenCalled();
  });

  it('login reads the access_token nested under content', async () => {
    http.post.mockResolvedValueOnce({ content: { access_token: 'nested-tok' } });
    await expect(service.login()).resolves.toBe('nested-tok');
  });

  it('login throws ApiError when no access_token is returned', async () => {
    http.post.mockResolvedValueOnce({});
    await expect(service.login()).rejects.toBeInstanceOf(ApiError);
  });

  it('login throws ConfigError when username/password env is missing', async () => {
    delete process.env.ROZETKA_USERNAME;
    await expect(service.login()).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('token prefers ROZETKA_TOKEN env over login', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    await expect(service.token()).resolves.toBe('env-tok');
    expect(http.post).not.toHaveBeenCalled();
  });

  it('getBusinessTypes applies the Bearer header from a mocked login', async () => {
    jest.spyOn(service, 'login').mockResolvedValue('tok-abc');
    await service.getBusinessTypes();
    expect(http.get).toHaveBeenCalledWith('markets/business-types', undefined, {
      Authorization: 'Bearer tok-abc',
    });
  });

  it('searchItems maps option names to the API query params with the Bearer header', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    await service.searchItems({
      page: 2,
      itemActive: 1,
      sort: 'price',
      productName: 'phone',
      findByText: 'pixel',
      catalogId: '80004',
      priceFrom: 100,
      priceTo: 500,
    });
    expect(http.get).toHaveBeenCalledWith(
      'items/search',
      {
        page: 2,
        item_active: 1,
        sort: 'price',
        product_name: 'phone',
        find_by_text: 'pixel',
        catalog_id: '80004',
        priceFrom: 100,
        priceTo: 500,
      },
      { Authorization: 'Bearer env-tok' },
    );
  });

  it('getOrder builds the orders/{id} path with the Bearer header', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    await service.getOrder('42');
    expect(http.get).toHaveBeenCalledWith('orders/42', undefined, {
      Authorization: 'Bearer env-tok',
    });
  });

  it('updateOrder PUTs the body to orders/{id} with the Bearer header', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    const body = { purchases: [{ id: 1, quantity: 3 }] };
    await service.updateOrder('42', body);
    expect(http.put).toHaveBeenCalledWith('orders/42', body, {
      Authorization: 'Bearer env-tok',
    });
  });

  it('logout POSTs to sites/logout with the Bearer header', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    await service.logout();
    expect(http.post).toHaveBeenCalledWith('sites/logout', undefined, {
      Authorization: 'Bearer env-tok',
    });
  });

  it('call sends GET props as query and POST props as body, both authenticated', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    await service.call('GET', 'items/search', { page: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'items/search',
      query: { page: 1 },
      headers: { Authorization: 'Bearer env-tok' },
    });

    http.request.mockClear();
    await service.call('POST', 'sites/logout', { foo: 'bar' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'sites/logout',
      body: { foo: 'bar' },
      headers: { Authorization: 'Bearer env-tok' },
    });
  });

  it('propagates upstream ApiError from the http client', async () => {
    process.env.ROZETKA_TOKEN = 'env-tok';
    http.get.mockRejectedValueOnce(new ApiError('HTTP 404', 404, undefined));
    await expect(service.getOrder('nope')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
    });
  });
});
