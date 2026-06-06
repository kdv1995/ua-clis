import { ZakazService } from './zakaz.service';

describe('ZakazService', () => {
  let http: { get: jest.Mock };
  let service: ZakazService;

  beforeEach(() => {
    http = { get: jest.fn().mockResolvedValue([]) };
    service = new ZakazService(http as never);
  });

  it('stores() GETs the stores collection', async () => {
    await service.stores();
    expect(http.get).toHaveBeenCalledWith('/stores/');
  });

  it('store() interpolates the id into the store path', async () => {
    http.get.mockResolvedValue({});
    await service.store('48215631');
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/');
  });

  it('categories() interpolates the id into the categories path', async () => {
    await service.categories('48215631');
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/categories/');
  });

  it('products() forwards props as the query argument', async () => {
    await service.products('48215631', { category: '4347503', page: 2 });
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/products/', {
      category: '4347503',
      page: 2,
    });
  });

  it('products() defaults to an empty query when no props are given', async () => {
    await service.products('48215631');
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/products/', {});
  });

  it('slots() interpolates the id into the delivery schedule plan path', async () => {
    http.get.mockResolvedValue({});
    await service.slots('48215631');
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/delivery_schedule/plan/');
  });

  it('url-encodes the id where interpolated', async () => {
    await service.store('a b/c');
    expect(http.get).toHaveBeenCalledWith('/stores/a%20b%2Fc/');
  });

  it('call() passes the path and props straight through', async () => {
    await service.call('/stores/48215631/products/', { page: 3 });
    expect(http.get).toHaveBeenCalledWith('/stores/48215631/products/', { page: 3 });
  });

  it('call() defaults to empty props', async () => {
    await service.call('/stores/');
    expect(http.get).toHaveBeenCalledWith('/stores/', {});
  });
});
