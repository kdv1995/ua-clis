import { createHmac } from 'crypto';
import { ConfigError } from '@ua-cli/core';
import { DeliveryService } from './delivery.service';

const PUBLIC = 'pub_test';
const SECRET = 'test-secret';

/** Independent re-implementation of the signature, to verify the service. */
function expectedSignature(payload: string): string {
  return createHmac('sha256', SECRET).update(payload).digest('hex');
}

describe('DeliveryService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: DeliveryService;
  const original = process.env;

  beforeEach(() => {
    process.env = {
      ...original,
      DELIVERY_PUBLIC_KEY: PUBLIC,
      DELIVERY_SECRET_KEY: SECRET,
    };
    http = {
      get: jest.fn().mockResolvedValue({ ok: true }),
      post: jest.fn().mockResolvedValue({ ok: true }),
      request: jest.fn().mockResolvedValue({ ok: true }),
    };
    service = new DeliveryService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('sign() computes HMAC-SHA256 hex over the payload for a FIXED known input', () => {
    const sig = service.sign('the-quick-brown-fox');
    // Fixed, precomputed expected hex for this exact input + secret.
    expect(sig).toBe('b5d0aa7793c5a65db06b25e0ddb7550c99ded15d51d0af8398a37fd83bd49d4e');
    expect(sig).toBe(expectedSignature('the-quick-brown-fox'));
    // HMAC-SHA256 hex is always 64 chars.
    expect(sig).toHaveLength(64);
  });

  it('createReceipt signs the serialized payload and attaches publicKey + signature', async () => {
    const props = { cityId: 1, weight: 2 };
    await service.createReceipt(props);
    expect(http.post).toHaveBeenCalledTimes(1);
    const [path, body] = http.post.mock.calls[0];
    expect(path).toBe('/api/v4/Public/PostCreateReceipts');
    // Original payload fields are preserved.
    expect(body).toEqual(
      expect.objectContaining({ cityId: 1, weight: 2, publicKey: PUBLIC }),
    );
    // Signature is HMAC-SHA256 over JSON.stringify(props) — fixed expected hex.
    const payload = JSON.stringify(props);
    expect(body.signature).toBe(
      'aff2b6ea14a2161cc6e16f20d6011341998c12bf9b1f6593878436993e5ca496',
    );
    expect(body.signature).toBe(expectedSignature(payload));
  });

  it('createReceipt throws ConfigError when keys are missing (and never calls http)', async () => {
    delete process.env.DELIVERY_SECRET_KEY;
    delete process.env.DELIVERY_PUBLIC_KEY;
    await expect(service.createReceipt({ cityId: 1 })).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('tracking works WITHOUT any keys configured (public endpoint)', async () => {
    delete process.env.DELIVERY_PUBLIC_KEY;
    delete process.env.DELIVERY_SECRET_KEY;
    await service.tracking('TTN-123');
    expect(http.get).toHaveBeenCalledWith('/api/v4/Public/tracking', { number: 'TTN-123' });
  });

  it('cities and warehouses are public GETs that work without keys', async () => {
    delete process.env.DELIVERY_PUBLIC_KEY;
    delete process.env.DELIVERY_SECRET_KEY;
    await service.cities({ FindByString: 'Kyiv' });
    await service.warehouses({ cityId: 5 });
    expect(http.get).toHaveBeenNthCalledWith(1, '/api/v4/Public/cities', {
      FindByString: 'Kyiv',
    });
    expect(http.get).toHaveBeenNthCalledWith(2, '/api/v4/Public/warehouses', { cityId: 5 });
  });

  it('calculate posts the payload to PostReceiptCalculate (public, unsigned)', async () => {
    delete process.env.DELIVERY_PUBLIC_KEY;
    delete process.env.DELIVERY_SECRET_KEY;
    await service.calculate({ weight: 3 });
    expect(http.post).toHaveBeenCalledWith('/api/v4/Public/PostReceiptCalculate', { weight: 3 });
  });

  it('call validates the HTTP method and rejects unknown verbs with ConfigError', async () => {
    await expect(service.call('FETCH', '/api/v4/Public/cities')).rejects.toBeInstanceOf(
      ConfigError,
    );
    expect(http.request).not.toHaveBeenCalled();
  });

  it('call routes GET as query and POST as body', async () => {
    await service.call('get', '/api/v4/Public/cities', { FindByString: 'Lviv' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: '/api/v4/Public/cities',
      query: { FindByString: 'Lviv' },
    });
    await service.call('post', '/api/v4/Public/PostReceiptCalculate', { weight: 1 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: '/api/v4/Public/PostReceiptCalculate',
      body: { weight: 1 },
    });
  });
});
