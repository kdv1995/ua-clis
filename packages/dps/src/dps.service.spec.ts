import { ConfigError } from '@ua-cli/core';
import { DpsService, DPS_PATHS } from './dps.service';

describe('DpsService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: DpsService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, DPS_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({ data: [] }),
      post: jest.fn().mockResolvedValue({ data: [] }),
      request: jest.fn().mockResolvedValue({ data: [] }),
    };
    service = new DpsService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('vat injects the token into the body and targets pdv_act/list', async () => {
    await service.vat({ edrpou: '12345678' });
    expect(http.post).toHaveBeenCalledWith(DPS_PATHS.vat, {
      token: 'test-token',
      edrpou: '12345678',
    });
    expect(DPS_PATHS.vat).toBe('/ws/api/public/registers/pdv_act/list');
  });

  it('nonProfit injects the token into the body and targets non-profit', async () => {
    await service.nonProfit({ edrpou: '99' });
    expect(http.post).toHaveBeenCalledWith(DPS_PATHS.nonProfit, {
      token: 'test-token',
      edrpou: '99',
    });
    expect(DPS_PATHS.nonProfit).toBe('/ws/api/public/registers/non-profit');
  });

  it('excise injects the token into the body and targets excise', async () => {
    await service.excise({ q: 'x' });
    expect(http.post).toHaveBeenCalledWith(DPS_PATHS.excise, {
      token: 'test-token',
      q: 'x',
    });
    expect(DPS_PATHS.excise).toBe('/ws/api/public/registers/excise');
  });

  it('vat defaults to a token-only body when no props are given', async () => {
    await service.vat();
    expect(http.post).toHaveBeenCalledWith(DPS_PATHS.vat, { token: 'test-token' });
  });

  it('singleTaxExport is an open GET with props as query and NO token', async () => {
    await service.singleTaxExport({ year: 2026 });
    expect(http.get).toHaveBeenCalledWith(DPS_PATHS.singleTaxExport, { year: 2026 });
    expect(http.get.mock.calls[0][1]).not.toHaveProperty('token');
    expect(DPS_PATHS.singleTaxExport).toBe('/ws/api/public/registers/export/reestr_edpod');
  });

  it('call sends props as the body with token injected for POST (uppercased)', async () => {
    await service.call('post', '/ws/api/public/registers/ev', { edrpou: '7' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/ws/api/public/registers/ev',
      query: undefined,
      body: { token: 'test-token', edrpou: '7' },
    });
  });

  it('call sends props as the query with NO token for GET', async () => {
    await service.call('GET', DPS_PATHS.singleTaxExport, { page: 2 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: DPS_PATHS.singleTaxExport,
      query: { page: 2 },
      body: undefined,
    });
  });

  it('throws ConfigError when DPS_TOKEN is missing (before any request)', async () => {
    delete process.env.DPS_TOKEN;
    await expect(service.vat({ edrpou: '1' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('call throws ConfigError when DPS_TOKEN is missing on a body method', async () => {
    delete process.env.DPS_TOKEN;
    await expect(
      service.call('POST', '/ws/api/public/registers/ev', {}),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('propagates upstream errors from the http client (no swallowing)', async () => {
    const boom = Object.assign(new Error('HTTP 401'), { name: 'ApiError' });
    http.post.mockRejectedValueOnce(boom);
    await expect(service.vat({})).rejects.toBe(boom);
  });
});
