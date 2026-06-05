import { ApiError } from '@ua-cli/core';
import { ProzorroService, ProzorroPage } from './prozorro.service';

function page<T = unknown>(data: T[] = []): ProzorroPage<T> {
  return { data, next_page: { offset: 'next-cursor' } };
}

describe('ProzorroService', () => {
  let http: { get: jest.Mock; request: jest.Mock };
  let service: ProzorroService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original };
    http = {
      get: jest.fn().mockResolvedValue(page()),
      request: jest.fn().mockResolvedValue(page()),
    };
    service = new ProzorroService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('getTenders hits the tenders feed with offset and limit', async () => {
    await service.getTenders({ offset: 'abc', limit: 10 });
    expect(http.get).toHaveBeenCalledWith('tenders', { offset: 'abc', limit: 10 });
  });

  it('getTenders omits unset paging params (empty query)', async () => {
    await service.getTenders();
    expect(http.get).toHaveBeenCalledWith('tenders', {});
  });

  it('getTender fetches a single tender by id', async () => {
    http.get.mockResolvedValueOnce({ data: { id: 't-1' } });
    const res = await service.getTender('t-1');
    expect(http.get).toHaveBeenCalledWith('tenders/t-1');
    expect(res.data).toEqual({ id: 't-1' });
  });

  it('getContracts passes the offset cursor through', async () => {
    await service.getContracts({ offset: 'c-cursor' });
    expect(http.get).toHaveBeenCalledWith('contracts', { offset: 'c-cursor' });
  });

  it('getContract targets the contracts detail path', async () => {
    await service.getContract('c-9');
    expect(http.get).toHaveBeenCalledWith('contracts/c-9');
  });

  it('getPlans and getPlan target the plans endpoints', async () => {
    await service.getPlans({ offset: 'p-cursor' });
    expect(http.get).toHaveBeenCalledWith('plans', { offset: 'p-cursor' });
    await service.getPlan('p-2');
    expect(http.get).toHaveBeenCalledWith('plans/p-2');
  });

  it('getAgreement and getFramework target their detail paths', async () => {
    await service.getAgreement('a-3');
    expect(http.get).toHaveBeenCalledWith('agreements/a-3');
    await service.getFramework('f-4');
    expect(http.get).toHaveBeenCalledWith('frameworks/f-4');
  });

  it('call issues an arbitrary read request with method uppercased', async () => {
    await service.call('get', '/tenders', { offset: 'x' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/tenders',
      query: { offset: 'x' },
    });
  });

  it('call defaults to an empty query when none is supplied', async () => {
    await service.call('GET', 'frameworks/f-1');
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'frameworks/f-1',
      query: {},
    });
  });

  it('propagates upstream ApiError from the http client unchanged', async () => {
    http.get.mockRejectedValueOnce(
      new ApiError('HTTP 404 from GET tenders/missing', 404, { status: 'error' }, {
        method: 'GET',
        url: 'tenders/missing',
      }),
    );
    await expect(service.getTender('missing')).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
    });
  });
});
