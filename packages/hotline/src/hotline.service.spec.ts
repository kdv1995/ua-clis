import { ConfigError } from '@ua-cli/core';
import { HotlineService } from './hotline.service';

describe('HotlineService', () => {
  let http: { get: jest.Mock; post: jest.Mock; put: jest.Mock; delete: jest.Mock; request: jest.Mock };
  let service: HotlineService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, HOTLINE_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new HotlineService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('bids hits /bids/ with auth_token in the query', async () => {
    await service.bids();
    expect(http.get).toHaveBeenCalledWith('/bids/', { auth_token: 'test-token' });
  });

  it('bids merges caller props on top of the auth query', async () => {
    await service.bids({ page: 2 });
    expect(http.get).toHaveBeenCalledWith('/bids/', { auth_token: 'test-token', page: 2 });
  });

  it('advices hits /offers/advices with auth_token in the query', async () => {
    await service.advices({ limit: 5 });
    expect(http.get).toHaveBeenCalledWith('/offers/advices', {
      auth_token: 'test-token',
      limit: 5,
    });
  });

  it('setBid POSTs /bids/ with the body and auth_token in the query', async () => {
    const body = { itemId: 1, bid: 12.5 };
    await service.setBid(body);
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/bids/',
      query: { auth_token: 'test-token' },
      body,
    });
  });

  it('deleteBid DELETEs /bids/{id} with auth_token in the query', async () => {
    await service.deleteBid('77');
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/bids/77',
      query: { auth_token: 'test-token' },
    });
  });

  it('throws ConfigError when the token env var is missing', async () => {
    delete process.env.HOTLINE_TOKEN;
    await expect(service.bids()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call sends props as query for GET (with auth_token)', async () => {
    await service.call('GET', '/bids/', { page: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/bids/',
      query: { auth_token: 'test-token', page: 1 },
      body: undefined,
    });
  });

  it('call sends props as body for POST (auth_token stays in query)', async () => {
    await service.call('POST', '/bids/', { itemId: 1, bid: 9 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/bids/',
      query: { auth_token: 'test-token' },
      body: { itemId: 1, bid: 9 },
    });
  });

  it('call sends props as query for DELETE', async () => {
    await service.call('DELETE', '/bids/5', { force: true });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/bids/5',
      query: { auth_token: 'test-token', force: true },
      body: undefined,
    });
  });
});
