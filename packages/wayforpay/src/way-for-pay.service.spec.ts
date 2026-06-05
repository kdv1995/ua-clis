import { createHmac } from 'crypto';
import { ApiError, ConfigError } from '@ua-cli/core';
import { WayForPayService } from './way-for-pay.service';

const MERCHANT = 'merch_test';
const SECRET = 'test-secret';

/** Independent re-implementation of the signature, to verify the service. */
function expectedSignature(values: Array<string | number>): string {
  return createHmac('md5', SECRET).update(values.map((v) => String(v)).join(';')).digest('hex');
}

function ok(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return { reasonCode: 1100, reason: 'Ok', ...extra };
}

describe('WayForPayService', () => {
  let http: { post: jest.Mock };
  let service: WayForPayService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      WAYFORPAY_MERCHANT_ACCOUNT: MERCHANT,
      WAYFORPAY_SECRET_KEY: SECRET,
      WAYFORPAY_DOMAIN: 'example.com',
    };
    http = { post: jest.fn().mockResolvedValue(ok()) };
    service = new WayForPayService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('checkStatus posts to /api with the standard envelope', async () => {
    await service.checkStatus('ORDER-1');
    expect(http.post).toHaveBeenCalledWith(
      '/api',
      expect.objectContaining({
        apiVersion: 1,
        transactionType: 'CHECK_STATUS',
        merchantAccount: MERCHANT,
        orderReference: 'ORDER-1',
      }),
    );
  });

  it('checkStatus signs merchantAccount;orderReference with HMAC_MD5 (fixed hex)', async () => {
    await service.checkStatus('ORDER-1');
    const sig = http.post.mock.calls[0][1].merchantSignature;
    // Fixed, precomputed expected hex for these exact inputs.
    expect(sig).toBe('318737762f51ad7f0b708e520142f5a0');
    expect(sig).toBe(expectedSignature([MERCHANT, 'ORDER-1']));
  });

  it('refund signs merchantAccount;orderReference;amount;currency (fixed hex)', async () => {
    await service.refund('ORDER-1', 100, 'UAH');
    const body = http.post.mock.calls[0][1];
    expect(body).toEqual(
      expect.objectContaining({
        transactionType: 'REFUND',
        orderReference: 'ORDER-1',
        amount: 100,
        currency: 'UAH',
        comment: '',
      }),
    );
    // Fixed, precomputed expected hex for these exact inputs and field order.
    expect(body.merchantSignature).toBe('02f65a002101b28336b09adb4946de04');
    expect(body.merchantSignature).toBe(expectedSignature([MERCHANT, 'ORDER-1', 100, 'UAH']));
  });

  it('refund forwards an optional comment', async () => {
    await service.refund('ORDER-1', 100, 'UAH', 'duplicate charge');
    expect(http.post).toHaveBeenCalledWith(
      '/api',
      expect.objectContaining({ comment: 'duplicate charge' }),
    );
  });

  it('transactionList signs merchantAccount;dateBegin;dateEnd', async () => {
    await service.transactionList(1000, 2000);
    const body = http.post.mock.calls[0][1];
    expect(body).toEqual(
      expect.objectContaining({
        transactionType: 'TRANSACTION_LIST',
        dateBegin: 1000,
        dateEnd: 2000,
      }),
    );
    expect(body.merchantSignature).toBe(expectedSignature([MERCHANT, 1000, 2000]));
  });

  it('createInvoice expands product arrays element-by-element in the signature', async () => {
    await service.createInvoice({
      orderReference: 'ORDER-1',
      orderDate: 1610000000,
      amount: 300,
      currency: 'UAH',
      productName: ['Book', 'Pen'],
      productCount: [2, 1],
      productPrice: [100, 100],
    });
    const body = http.post.mock.calls[0][1];
    expect(body).toEqual(
      expect.objectContaining({
        transactionType: 'CREATE_INVOICE',
        merchantDomainName: 'example.com',
        orderReference: 'ORDER-1',
      }),
    );
    expect(body.merchantSignature).toBe(
      expectedSignature([
        MERCHANT,
        'example.com',
        'ORDER-1',
        1610000000,
        300,
        'UAH',
        'Book',
        'Pen',
        2,
        1,
        100,
        100,
      ]),
    );
  });

  it('createInvoice throws ConfigError when no domain is available', async () => {
    delete process.env.WAYFORPAY_DOMAIN;
    await expect(
      service.createInvoice({
        orderReference: 'ORDER-1',
        orderDate: 1610000000,
        amount: 300,
        currency: 'UAH',
        productName: ['Book'],
        productCount: [1],
        productPrice: [300],
      }),
    ).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('removeInvoice signs merchantAccount;orderReference', async () => {
    await service.removeInvoice('ORDER-1');
    const body = http.post.mock.calls[0][1];
    expect(body.transactionType).toBe('REMOVE_INVOICE');
    expect(body.merchantSignature).toBe(expectedSignature([MERCHANT, 'ORDER-1']));
  });

  it('throws ConfigError when merchant credentials are missing', async () => {
    delete process.env.WAYFORPAY_MERCHANT_ACCOUNT;
    await expect(service.checkStatus('ORDER-1')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('maps a non-1100 reasonCode to an ApiError', async () => {
    http.post.mockResolvedValueOnce({ reasonCode: 1101, reason: 'Signature is incorrect' });
    await expect(service.checkStatus('ORDER-1')).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: 'Signature is incorrect',
    });
  });

  it('request with explicit signatureFields computes the signature', async () => {
    await service.request('CHECK_STATUS', { orderReference: 'ORDER-1' }, [MERCHANT, 'ORDER-1']);
    const body = http.post.mock.calls[0][1];
    expect(body.merchantSignature).toBe(expectedSignature([MERCHANT, 'ORDER-1']));
  });

  it('request without signatureFields requires a precomputed merchantSignature', async () => {
    await expect(service.request('SOME_TYPE', { foo: 'bar' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('request passes through a precomputed merchantSignature from props', async () => {
    await service.request('SOME_TYPE', { foo: 'bar', merchantSignature: 'precomputed' });
    expect(http.post).toHaveBeenCalledWith(
      '/api',
      expect.objectContaining({ transactionType: 'SOME_TYPE', merchantSignature: 'precomputed' }),
    );
  });
});
