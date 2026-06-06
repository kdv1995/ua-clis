import { ConfigError } from '@ua-cli/core';
import { SalesDriveService } from './salesdrive.service';

describe('SalesDriveService', () => {
  let http: { post: jest.Mock; get: jest.Mock; put: jest.Mock; delete: jest.Mock };
  let service: SalesDriveService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, SALESDRIVE_FORM_KEY: 'form-key' };
    http = {
      post: jest.fn().mockResolvedValue({}),
      get: jest.fn().mockResolvedValue({}),
      put: jest.fn().mockResolvedValue({}),
      delete: jest.fn().mockResolvedValue({}),
    };
    service = new SalesDriveService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('orders posts to /api/order/list/ with the form key injected and props spread', async () => {
    await service.orders({ page: 2, filter: { statusId: 1 } });
    expect(http.post).toHaveBeenCalledWith('/api/order/list/', {
      form: 'form-key',
      page: 2,
      filter: { statusId: 1 },
    });
  });

  it('order posts to /api/order/get/ with form and id', async () => {
    await service.order('555');
    expect(http.post).toHaveBeenCalledWith('/api/order/get/', { form: 'form-key', id: '555' });
  });

  it('orderAdd posts to /api/order/add/ with form, getResultData and data', async () => {
    await service.orderAdd({ products: [{ id: 1 }] });
    expect(http.post).toHaveBeenCalledWith('/api/order/add/', {
      form: 'form-key',
      getResultData: 1,
      data: { products: [{ id: 1 }] },
    });
  });

  it('call POST injects the form key into the body', async () => {
    await service.call('POST', '/api/custom/', { a: 1 });
    expect(http.post).toHaveBeenCalledWith('/api/custom/', { form: 'form-key', a: 1 });
  });

  it('call GET routes props into the query string and never adds form', async () => {
    await service.call('GET', '/api/order/list/', { page: 1 });
    expect(http.get).toHaveBeenCalledWith('/api/order/list/', { page: 1 });
    expect(http.post).not.toHaveBeenCalled();
  });

  it('call DELETE routes props into the query string', async () => {
    await service.call('DELETE', '/api/order/', { id: 9 });
    expect(http.delete).toHaveBeenCalledWith('/api/order/', { id: 9 });
  });

  it('throws ConfigError when SALESDRIVE_FORM_KEY is missing (orders)', async () => {
    delete process.env.SALESDRIVE_FORM_KEY;
    await expect(service.orders()).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('throws ConfigError when the form key is missing on a write call', async () => {
    delete process.env.SALESDRIVE_FORM_KEY;
    await expect(service.orderAdd({})).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });
});
