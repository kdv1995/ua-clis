import { createHash } from 'crypto';
import { ConfigError } from '@ua-cli/core';
import { LiqPayService } from './liqpay.service';

/** Recompute the expected pair independently of the implementation. */
function expectedPair(
  params: Record<string, unknown>,
  publicKey: string,
  privateKey: string,
): { data: string; signature: string } {
  const json = JSON.stringify({ ...params, public_key: publicKey, version: 3 });
  const data = Buffer.from(json).toString('base64');
  const signature = createHash('sha1')
    .update(privateKey + data + privateKey)
    .digest('base64');
  return { data, signature };
}

describe('LiqPayService', () => {
  let http: { request: jest.Mock };
  let service: LiqPayService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, LIQPAY_PUBLIC_KEY: 'pub', LIQPAY_PRIVATE_KEY: 'priv' };
    http = { request: jest.fn().mockResolvedValue({ status: 'success' }) };
    service = new LiqPayService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('sign injects public_key/version and computes sha1(private+data+private) base64 for a fixed input', () => {
    const { data, signature } = service.sign({ action: 'status', order_id: 'order-1' });

    // Known fixed vector for the documented payload.
    expect(data).toBe(
      'eyJhY3Rpb24iOiJzdGF0dXMiLCJvcmRlcl9pZCI6Im9yZGVyLTEiLCJwdWJsaWNfa2V5IjoicHViIiwidmVyc2lvbiI6M30=',
    );
    expect(signature).toBe('SpUnT1LV4ZrecTNzmZNGpfawVUo=');

    // And it matches an independent recomputation of the algorithm.
    const expected = expectedPair({ action: 'status', order_id: 'order-1' }, 'pub', 'priv');
    expect(data).toBe(expected.data);
    expect(signature).toBe(expected.signature);

    // data must be the base64 of the JSON with public_key + version:3 merged in.
    const decoded = JSON.parse(Buffer.from(data, 'base64').toString());
    expect(decoded).toMatchObject({
      action: 'status',
      order_id: 'order-1',
      public_key: 'pub',
      version: 3,
    });
  });

  it('sign throws ConfigError when public key env is missing', () => {
    delete process.env.LIQPAY_PUBLIC_KEY;
    expect(() => service.sign({ action: 'status' })).toThrow(ConfigError);
  });

  it('sign throws ConfigError when private key env is missing', () => {
    delete process.env.LIQPAY_PRIVATE_KEY;
    expect(() => service.sign({ action: 'status' })).toThrow(ConfigError);
  });

  it('request POSTs url-encoded data+signature to /api/request with form content type', async () => {
    await service.request('status', { order_id: 'order-1' });

    const { data, signature } = expectedPair({ action: 'status', order_id: 'order-1' }, 'pub', 'priv');
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/api/request',
      rawBody: `data=${encodeURIComponent(data)}&signature=${encodeURIComponent(signature)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  });

  it('request returns the parsed JSON response from the http client', async () => {
    http.request.mockResolvedValueOnce({ status: 'success', order_id: 'order-1' });
    const res = await service.request('status', { order_id: 'order-1' });
    expect(res).toEqual({ status: 'success', order_id: 'order-1' });
  });

  it('status sends action status with the order_id', async () => {
    await service.status('ORD-42');
    const { data } = expectedPair({ action: 'status', order_id: 'ORD-42' }, 'pub', 'priv');
    const body = http.request.mock.calls[0][0].rawBody as string;
    expect(body).toContain(`data=${encodeURIComponent(data)}`);
    const decoded = JSON.parse(Buffer.from(data, 'base64').toString());
    expect(decoded).toMatchObject({ action: 'status', order_id: 'ORD-42' });
  });

  it('refund sends action refund with order_id and amount', async () => {
    await service.refund('ORD-7', 150);
    const sent = http.request.mock.calls[0][0].rawBody as string;
    const dataParam = decodeURIComponent(sent.split('&')[0].replace('data=', ''));
    const decoded = JSON.parse(Buffer.from(dataParam, 'base64').toString());
    expect(decoded).toMatchObject({ action: 'refund', order_id: 'ORD-7', amount: 150 });
  });

  it('request surfaces upstream errors (ApiError) without catching them', async () => {
    const err = Object.assign(new Error('HTTP 402'), { name: 'ApiError' });
    http.request.mockRejectedValueOnce(err);
    await expect(service.request('status', { order_id: 'x' })).rejects.toBe(err);
  });

  it('request throws ConfigError before any network call when creds are missing', async () => {
    delete process.env.LIQPAY_PRIVATE_KEY;
    await expect(service.request('status', { order_id: 'x' })).rejects.toBeInstanceOf(ConfigError);
    expect(http.request).not.toHaveBeenCalled();
  });

  it('checkoutUrl builds the hosted checkout redirect with the signed pair (no network)', () => {
    const res = service.checkoutUrl({ amount: 1, currency: 'UAH', order_id: 'O1', description: 'd' });
    const { data, signature } = expectedPair(
      { action: 'checkout', amount: 1, currency: 'UAH', order_id: 'O1', description: 'd' },
      'pub',
      'priv',
    );
    expect(res.data).toBe(data);
    expect(res.signature).toBe(signature);
    expect(res.url).toBe(
      `https://www.liqpay.ua/api/3/checkout?data=${encodeURIComponent(data)}&signature=${encodeURIComponent(signature)}`,
    );
    expect(http.request).not.toHaveBeenCalled();
  });
});
