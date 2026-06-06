import { ConfigError } from '@ua-cli/core';
import { KeyCrmService } from './keycrm.service';

describe('KeyCrmService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
  };
  let service: KeyCrmService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, KEYCRM_API_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
    };
    service = new KeyCrmService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('applies the Bearer Authorization header from KEYCRM_API_TOKEN', async () => {
    await service.orders({ limit: 5 });
    expect(http.get).toHaveBeenCalledWith('/order', { limit: 5 }, {
      Authorization: 'Bearer test-token',
    });
  });

  it('orders() lists GET /order with query props', async () => {
    await service.orders({ limit: 20, page: 2 });
    expect(http.get).toHaveBeenCalledWith(
      '/order',
      { limit: 20, page: 2 },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
    expect(http.post).not.toHaveBeenCalled();
  });

  it('order() fetches GET /order/{id}', async () => {
    await service.order('42');
    expect(http.get).toHaveBeenCalledWith(
      '/order/42',
      {},
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('buyers() lists GET /buyer', async () => {
    await service.buyers({ limit: 10 });
    expect(http.get).toHaveBeenCalledWith(
      '/buyer',
      { limit: 10 },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('products() lists GET /products', async () => {
    await service.products();
    expect(http.get).toHaveBeenCalledWith(
      '/products',
      {},
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('cards() lists GET /pipelines/cards', async () => {
    await service.cards({ page: 3 });
    expect(http.get).toHaveBeenCalledWith(
      '/pipelines/cards',
      { page: 3 },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('createOrder() posts the payload as a body to /order', async () => {
    await service.createOrder({ source_id: 1, buyer: { full_name: 'Іван' } });
    expect(http.post).toHaveBeenCalledWith(
      '/order',
      { source_id: 1, buyer: { full_name: 'Іван' } },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call() routes GET props into the query string', async () => {
    await service.call('GET', '/order', { 'filter[status_id]': 2 });
    expect(http.get).toHaveBeenCalledWith(
      '/order',
      { 'filter[status_id]': 2 },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('call() routes DELETE props into the query string', async () => {
    await service.call('DELETE', '/order/1', { soft: true });
    expect(http.delete).toHaveBeenCalledWith(
      '/order/1',
      { soft: true },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('call() routes POST props into the request body', async () => {
    await service.call('POST', '/order', { source_id: 1 });
    expect(http.post).toHaveBeenCalledWith(
      '/order',
      { source_id: 1 },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('call() routes PUT props into the request body', async () => {
    await service.call('PUT', '/order/1', { manager_comment: 'ok' });
    expect(http.put).toHaveBeenCalledWith(
      '/order/1',
      { manager_comment: 'ok' },
      expect.objectContaining({ Authorization: 'Bearer test-token' }),
    );
  });

  it('rejects with ConfigError when KEYCRM_API_TOKEN is missing', async () => {
    delete process.env.KEYCRM_API_TOKEN;
    await expect(service.orders()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });
});
