import { ConfigError } from '@ua-cli/core';
import { RemOnlineService } from './remonline.service';

describe('RemOnlineService', () => {
  let http: {
    get: jest.Mock;
    post: jest.Mock;
    put: jest.Mock;
    delete: jest.Mock;
  };
  let service: RemOnlineService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, REMONLINE_API_KEY: 'test-key' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
    };
    service = new RemOnlineService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('applies the Bearer Authorization header from REMONLINE_API_KEY', async () => {
    await service.orders({ page: 1 });
    expect(http.get).toHaveBeenCalledWith('/orders/', { page: 1 }, {
      Authorization: 'Bearer test-key',
    });
  });

  it('orders() lists GET /orders/ with query props', async () => {
    await service.orders({ page: 2, branch_id: 12 });
    expect(http.get).toHaveBeenCalledWith(
      '/orders/',
      { page: 2, branch_id: 12 },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
    expect(http.post).not.toHaveBeenCalled();
  });

  it('order() fetches GET /orders/{id}', async () => {
    await service.order('42');
    expect(http.get).toHaveBeenCalledWith(
      '/orders/42',
      {},
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('clients() lists GET /clients/', async () => {
    await service.clients({ page: 1 });
    expect(http.get).toHaveBeenCalledWith(
      '/clients/',
      { page: 1 },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('leads() lists GET /leads/', async () => {
    await service.leads();
    expect(http.get).toHaveBeenCalledWith(
      '/leads/',
      {},
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('createLead() posts the payload as a body to /leads/', async () => {
    await service.createLead({ name: 'Іван', phone: '+380000000000' });
    expect(http.post).toHaveBeenCalledWith(
      '/leads/',
      { name: 'Іван', phone: '+380000000000' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call() routes GET props into the query string', async () => {
    await service.call('GET', '/orders/', { branch_id: 3 });
    expect(http.get).toHaveBeenCalledWith(
      '/orders/',
      { branch_id: 3 },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('call() routes DELETE props into the query string', async () => {
    await service.call('DELETE', '/leads/1', { soft: true });
    expect(http.delete).toHaveBeenCalledWith(
      '/leads/1',
      { soft: true },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('call() routes POST props into the request body', async () => {
    await service.call('POST', '/leads/', { name: 'Test' });
    expect(http.post).toHaveBeenCalledWith(
      '/leads/',
      { name: 'Test' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('call() routes PUT props into the request body', async () => {
    await service.call('PUT', '/orders/1', { manager_notes: 'ok' });
    expect(http.put).toHaveBeenCalledWith(
      '/orders/1',
      { manager_notes: 'ok' },
      expect.objectContaining({ Authorization: 'Bearer test-key' }),
    );
  });

  it('rejects with ConfigError when REMONLINE_API_KEY is missing', async () => {
    delete process.env.REMONLINE_API_KEY;
    await expect(service.orders()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });
});
