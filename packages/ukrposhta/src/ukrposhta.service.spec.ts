import { ApiError, ConfigError } from '@ua-cli/core';
import { UkrposhtaService } from './ukrposhta.service';

describe('UkrposhtaService', () => {
  let http: { get: jest.Mock; post: jest.Mock; request: jest.Mock };
  let service: UkrposhtaService;
  const original = process.env;
  const auth = { Authorization: 'Bearer test-bearer' };

  beforeEach(() => {
    process.env = {
      ...original,
      UKRPOSHTA_BEARER: 'test-bearer',
      UKRPOSHTA_TOKEN: 'cp-token',
    };
    http = {
      get: jest.fn().mockResolvedValue({}),
      post: jest.fn().mockResolvedValue({}),
      request: jest.fn().mockResolvedValue({}),
    };
    service = new UkrposhtaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('getDoc calls GET /doc with the Bearer auth header', async () => {
    await service.getDoc();
    expect(http.get).toHaveBeenCalledWith('doc', undefined, auth);
  });

  it('getApiDocs calls GET /api-docs', async () => {
    await service.getApiDocs();
    expect(http.get).toHaveBeenCalledWith('api-docs', undefined, auth);
  });

  it('getAddress encodes the id into the path', async () => {
    await service.getAddress('a/b 1');
    expect(http.get).toHaveBeenCalledWith('addresses/a%2Fb%201', undefined, auth);
  });

  it('createAddress POSTs the body to /addresses with auth', async () => {
    await service.createAddress({ city: 'Kyiv' });
    expect(http.post).toHaveBeenCalledWith('addresses', { city: 'Kyiv' }, auth);
  });

  it('createClient POSTs the body to /clients with auth', async () => {
    await service.createClient({ name: 'Acme' });
    expect(http.post).toHaveBeenCalledWith('clients', { name: 'Acme' }, auth);
  });

  it('createShipment POSTs the body to /shipments with auth', async () => {
    await service.createShipment({ weight: 1 });
    expect(http.post).toHaveBeenCalledWith('shipments', { weight: 1 }, auth);
  });

  it('getShipment encodes the uuid into the path', async () => {
    await service.getShipment('uuid-1');
    expect(http.get).toHaveBeenCalledWith('shipments/uuid-1', undefined, auth);
  });

  it('createShipmentGroup POSTs the body to /shipment-groups with auth', async () => {
    await service.createShipmentGroup({ name: 'G1' });
    expect(http.post).toHaveBeenCalledWith('shipment-groups', { name: 'G1' }, auth);
  });

  it('getShipmentGroupCount sends the counterparty token as a ?token= query param', async () => {
    await service.getShipmentGroupCount('grp-1');
    expect(http.get).toHaveBeenCalledWith(
      'shipment-groups/grp-1/shipments-count',
      { token: 'cp-token' },
      auth,
    );
  });

  it('getShipmentGroupCount throws ConfigError when UKRPOSHTA_TOKEN is missing', async () => {
    delete process.env.UKRPOSHTA_TOKEN;
    await expect(service.getShipmentGroupCount('grp-1')).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('throws ConfigError when UKRPOSHTA_BEARER is missing (auth read lazily)', async () => {
    delete process.env.UKRPOSHTA_BEARER;
    await expect(service.getDoc()).rejects.toBeInstanceOf(ConfigError);
    expect(http.get).not.toHaveBeenCalled();
  });

  it('call with POST sends props as the JSON body', async () => {
    await service.call('POST', 'shipments', { weight: 2 });
    expect(http.request).toHaveBeenCalledWith({
      method: 'POST',
      path: 'shipments',
      query: undefined,
      body: { weight: 2 },
      headers: auth,
    });
  });

  it('call with GET sends props as the query', async () => {
    await service.call('GET', 'addresses/x', { lang: 'ua' });
    expect(http.request).toHaveBeenCalledWith({
      method: 'GET',
      path: 'addresses/x',
      query: { lang: 'ua' },
      body: undefined,
      headers: auth,
    });
  });

  it('propagates upstream ApiError from the http client unchanged', async () => {
    http.post.mockRejectedValueOnce(new ApiError('HTTP 422', 422, { error: 'bad' }));
    await expect(service.createShipment({})).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
    });
  });
});
