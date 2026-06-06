import { ConfigError } from '@ua-cli/core';
import { TabletkiService } from './tabletki.service';

describe('TabletkiService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: TabletkiService;
  const original = process.env;
  const login = 'pharmacy-login';
  const password = 'pharmacy-pass';
  const expectedAuth = `Basic ${Buffer.from(`${login}:${password}`).toString('base64')}`;

  beforeEach(() => {
    process.env = {
      ...original,
      TABLETKI_LOGIN: login,
      TABLETKI_PASSWORD: password,
    };
    http = {
      get: jest.fn().mockResolvedValue([]),
      post: jest.fn().mockResolvedValue({ ok: true }),
      request: jest.fn().mockResolvedValue({ ok: true }),
    };
    service = new TabletkiService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('orders hits GET /api/Orders with the props as query and Basic auth', async () => {
    await service.orders({ limit: 10 });
    expect(http.get).toHaveBeenCalledWith(
      '/api/Orders',
      { limit: 10 },
      { Authorization: expectedAuth },
    );
  });

  it('ordersByDate interpolates and URL-encodes branchId and dateStr into the path', async () => {
    await service.ordersByDate('branch 7', '2026/06/06');
    const [path, query, headers] = http.get.mock.calls[0];
    expect(path).toBe('/api/OrdersByDate/branch%207/2026%2F06%2F06');
    expect(query).toBeUndefined();
    expect(headers).toEqual({ Authorization: expectedAuth });
  });

  it('setStatus posts to /api/Orders/newStatus with the body and Basic auth', async () => {
    await service.setStatus({ orderId: 'o1', status: 5 });
    expect(http.post).toHaveBeenCalledWith(
      '/api/Orders/newStatus',
      { orderId: 'o1', status: 5 },
      { Authorization: expectedAuth },
    );
  });

  it('deliveryServices hits GET /api/Delivery/services with Basic auth', async () => {
    await service.deliveryServices();
    expect(http.get).toHaveBeenCalledWith(
      '/api/Delivery/services',
      undefined,
      { Authorization: expectedAuth },
    );
  });

  it('sends an HTTP Basic Authorization header of base64(login + ":" + password)', async () => {
    await service.orders();
    const headers = http.get.mock.calls[0][2] as Record<string, string>;
    expect(headers.Authorization).toBe(expectedAuth);
  });

  it('call routes GET props to the query string', async () => {
    await service.call('get', '/api/Orders', { branchID: 'b1' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/Orders',
      query: { branchID: 'b1' },
      headers: { Authorization: expectedAuth },
    });
  });

  it('call routes DELETE props to the query string', async () => {
    await service.call('delete', '/api/Orders/o1', { reason: 'x' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'DELETE',
      path: '/api/Orders/o1',
      query: { reason: 'x' },
      headers: { Authorization: expectedAuth },
    });
  });

  it('call routes POST props to the JSON body', async () => {
    await service.call('post', '/api/Orders/newStatus', { orderId: 'o1', status: 3 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/api/Orders/newStatus',
      body: { orderId: 'o1', status: 3 },
      headers: { Authorization: expectedAuth },
    });
  });

  it('call rejects with ConfigError on an unsupported HTTP method', async () => {
    await expect(service.call('FETCH', '/api/Orders')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('rejects with ConfigError when TABLETKI_LOGIN is missing', async () => {
    delete process.env.TABLETKI_LOGIN;
    await expect(service.orders()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('rejects with ConfigError when TABLETKI_PASSWORD is missing', async () => {
    delete process.env.TABLETKI_PASSWORD;
    await expect(service.setStatus({ orderId: 'o1' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('call rejects with ConfigError too when credentials are missing', async () => {
    delete process.env.TABLETKI_PASSWORD;
    await expect(service.call('GET', '/api/Orders')).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });
});
