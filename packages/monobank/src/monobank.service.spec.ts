import { ConfigError } from '@ua-cli/core';
import { MonobankService } from './monobank.service';

const AUTH = { 'X-Token': 'test-token' };

describe('MonobankService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: MonobankService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, MONOBANK_TOKEN: 'test-token' };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new MonobankService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('createInvoice posts to the create endpoint with the X-Token header and ccy default', async () => {
    await service.createInvoice({ amount: 4200 });
    expect(http.post).toHaveBeenCalledWith(
      '/api/merchant/invoice/create',
      { amount: 4200, ccy: 980 },
      AUTH,
    );
  });

  it('createInvoice lets an explicit ccy and extra fields override the default', async () => {
    await service.createInvoice({ amount: 100, ccy: 840, redirectUrl: 'https://x' });
    expect(http.post).toHaveBeenCalledWith(
      '/api/merchant/invoice/create',
      { amount: 100, ccy: 840, redirectUrl: 'https://x' },
      AUTH,
    );
  });

  it('invoiceStatus issues a GET with the invoiceId query and auth header', async () => {
    await service.invoiceStatus('inv-1');
    expect(http.get).toHaveBeenCalledWith(
      '/api/merchant/invoice/status',
      { invoiceId: 'inv-1' },
      AUTH,
    );
  });

  it('cancelInvoice omits amount for a full refund and includes it for a partial one', async () => {
    await service.cancelInvoice('inv-2');
    expect(http.post).toHaveBeenCalledWith(
      '/api/merchant/invoice/cancel',
      { invoiceId: 'inv-2' },
      AUTH,
    );
    await service.cancelInvoice('inv-2', 500);
    expect(http.post).toHaveBeenLastCalledWith(
      '/api/merchant/invoice/cancel',
      { invoiceId: 'inv-2', amount: 500 },
      AUTH,
    );
  });

  it('removeInvoice posts only the invoiceId', async () => {
    await service.removeInvoice('inv-3');
    expect(http.post).toHaveBeenCalledWith(
      '/api/merchant/invoice/remove',
      { invoiceId: 'inv-3' },
      AUTH,
    );
  });

  it('paymentInfo and details issue authenticated GETs', async () => {
    await service.paymentInfo('inv-4');
    expect(http.get).toHaveBeenCalledWith(
      '/api/merchant/invoice/payment-info',
      { invoiceId: 'inv-4' },
      AUTH,
    );
    await service.details();
    expect(http.get).toHaveBeenCalledWith('/api/merchant/details', undefined, AUTH);
  });

  it('statement sends from and optionally to as the query', async () => {
    await service.statement(1700000000);
    expect(http.get).toHaveBeenCalledWith(
      '/api/merchant/statement',
      { from: 1700000000 },
      AUTH,
    );
    await service.statement(1700000000, 1700100000);
    expect(http.get).toHaveBeenLastCalledWith(
      '/api/merchant/statement',
      { from: 1700000000, to: 1700100000 },
      AUTH,
    );
  });

  it('walletPayment posts the body, walletList GETs by walletId', async () => {
    await service.walletPayment({ walletId: 'w1', amount: 10, ccy: 980 });
    expect(http.post).toHaveBeenCalledWith(
      '/api/merchant/wallet/payment',
      { walletId: 'w1', amount: 10, ccy: 980 },
      AUTH,
    );
    await service.walletList('w1');
    expect(http.get).toHaveBeenCalledWith('/api/merchant/wallet', { walletId: 'w1' }, AUTH);
  });

  it('call routes props to the query for GET and to the body for POST', async () => {
    await service.call('GET', '/api/merchant/details', { a: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/merchant/details',
      query: { a: 1 },
      body: undefined,
      headers: AUTH,
    });
    await service.call('POST', '/api/merchant/invoice/cancel', { invoiceId: 'x' });
    expect(http.request).toHaveBeenLastCalledWith({
      method: 'POST',
      path: '/api/merchant/invoice/cancel',
      query: undefined,
      body: { invoiceId: 'x' },
      headers: AUTH,
    });
  });

  it('throws ConfigError (and skips the request) when MONOBANK_TOKEN is missing', async () => {
    delete process.env.MONOBANK_TOKEN;
    await expect(service.details()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('surfaces upstream ApiError thrown by the HttpClient', async () => {
    const err = Object.assign(new Error('HTTP 403'), { name: 'ApiError', status: 403 });
    http.get.mockRejectedValueOnce(err);
    await expect(service.details()).rejects.toMatchObject({ name: 'ApiError', status: 403 });
  });
});
