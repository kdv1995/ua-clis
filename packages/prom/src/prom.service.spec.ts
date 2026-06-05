import { ConfigError } from '@ua-cli/core';
import { PromService } from './prom.service';

const AUTH = { Authorization: 'Bearer test-token' };

describe('PromService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
    request: jest.Mock;
  };
  let service: PromService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, PROM_API_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({ products: [] }),
      post: jest.fn().mockResolvedValue({ products: [] }),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new PromService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('listProducts sends limit/last_id/group_id query with Bearer auth', async () => {
    await service.listProducts({ limit: 50, lastId: 10, groupId: 3 });
    expect(http.get).toHaveBeenCalledWith(
      'products/list',
      { limit: 50, last_id: 10, group_id: 3 },
      AUTH,
    );
  });

  it('getProduct targets the id path with auth', async () => {
    await service.getProduct('abc');
    expect(http.get).toHaveBeenCalledWith('products/abc', undefined, AUTH);
  });

  it('getProductByExternalId targets the by_external_id path', async () => {
    await service.getProductByExternalId('SKU-9');
    expect(http.get).toHaveBeenCalledWith('products/by_external_id/SKU-9', undefined, AUTH);
  });

  it('editProducts wraps the array under a products body key', async () => {
    await service.editProducts([{ id: 1, price: 9 }]);
    expect(http.post).toHaveBeenCalledWith(
      'products/edit',
      { products: [{ id: 1, price: 9 }] },
      AUTH,
    );
  });

  it('listOrders forwards status and date filters', async () => {
    await service.listOrders({
      limit: 20,
      lastId: 5,
      status: 'received',
      dateFrom: '2026-01-01',
      dateTo: '2026-02-01',
    });
    expect(http.get).toHaveBeenCalledWith(
      'orders/list',
      {
        limit: 20,
        last_id: 5,
        status: 'received',
        date_from: '2026-01-01',
        date_to: '2026-02-01',
      },
      AUTH,
    );
  });

  it('getOrder targets the order id path', async () => {
    await service.getOrder('777');
    expect(http.get).toHaveBeenCalledWith('orders/777', undefined, AUTH);
  });

  it('setOrderStatus posts ids and status in the body', async () => {
    await service.setOrderStatus([1, 2], 'delivered');
    expect(http.post).toHaveBeenCalledWith(
      'orders/set_status',
      { ids: [1, 2], status: 'delivered' },
      AUTH,
    );
  });

  it('listClients sends pagination query', async () => {
    await service.listClients({ limit: 30, lastId: 100 });
    expect(http.get).toHaveBeenCalledWith(
      'clients/list',
      { limit: 30, last_id: 100 },
      AUTH,
    );
  });

  it('getClient targets the client id path', async () => {
    await service.getClient('42');
    expect(http.get).toHaveBeenCalledWith('clients/42', undefined, AUTH);
  });

  it('reference lists hit their fixed endpoints', async () => {
    await service.listPaymentOptions();
    await service.listDeliveryOptions();
    await service.listGroups();
    expect(http.get).toHaveBeenCalledWith('payment_options/list', undefined, AUTH);
    expect(http.get).toHaveBeenCalledWith('delivery_options/list', undefined, AUTH);
    expect(http.get).toHaveBeenCalledWith('groups/list', undefined, AUTH);
  });

  it('listMessages forwards the limit', async () => {
    await service.listMessages({ limit: 15 });
    expect(http.get).toHaveBeenCalledWith(
      'messages/list',
      { limit: 15, last_id: undefined, status: undefined },
      AUTH,
    );
  });

  it('call sends props as query for GET', async () => {
    await service.call('GET', 'products/list', { limit: 5 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'products/list',
      query: { limit: 5 },
      body: undefined,
      headers: AUTH,
    });
  });

  it('call sends props as body for POST and uppercases the method', async () => {
    await service.call('post', 'orders/set_status', { ids: [1], status: 'x' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'orders/set_status',
      query: undefined,
      body: { ids: [1], status: 'x' },
      headers: AUTH,
    });
  });

  it('throws ConfigError when PROM_API_TOKEN is missing (before any request)', async () => {
    delete process.env.PROM_API_TOKEN;
    await expect(service.listProducts()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('propagates upstream errors from the http client (no swallowing)', async () => {
    const boom = Object.assign(new Error('HTTP 401'), { name: 'ApiError' });
    http.get.mockRejectedValueOnce(boom);
    await expect(service.getOrder('1')).rejects.toBe(boom);
  });
});
