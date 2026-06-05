import { ApiError, ConfigError } from '@ua-cli/core';
import { NovaPoshtaService, NovaPoshtaResponse } from './nova-poshta.service';

function ok<T = unknown>(data: T[] = []): NovaPoshtaResponse<T> {
  return { success: true, data, errors: [], warnings: [], info: [] };
}

describe('NovaPoshtaService', () => {
  let http: { post: jest.Mock };
  let service: NovaPoshtaService;
  const original = process.env;

  beforeEach(() => {
    process.env = { ...original, NOVA_POSHTA_API_KEY: 'test-key' };
    http = { post: jest.fn().mockResolvedValue(ok()) };
    service = new NovaPoshtaService(http as never);
  });

  afterAll(() => {
    process.env = original;
  });

  it('builds the standard envelope with apiKey/model/method/properties', async () => {
    await service.call('Address', 'getCities', { Limit: '5' });
    expect(http.post).toHaveBeenCalledWith('', {
      apiKey: 'test-key',
      modelName: 'Address',
      calledMethod: 'getCities',
      methodProperties: { Limit: '5' },
    });
  });

  it('throws ConfigError when the API key env var is missing', async () => {
    delete process.env.NOVA_POSHTA_API_KEY;
    await expect(service.call('Address', 'getCities')).rejects.toBeInstanceOf(ConfigError);
    expect(http.post).not.toHaveBeenCalled();
  });

  it('throws ApiError with joined messages when success is false', async () => {
    http.post.mockResolvedValueOnce({
      success: false,
      data: [],
      errors: ['API key expired', 'Invalid'],
      warnings: [],
      info: [],
    });
    await expect(service.call('Address', 'getCities')).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: 'API key expired; Invalid',
    });
  });

  it('track maps each number into a Documents entry with Phone', async () => {
    await service.track(['111', '222'], '380501112233');
    expect(http.post).toHaveBeenCalledWith(
      '',
      expect.objectContaining({
        modelName: 'TrackingDocument',
        calledMethod: 'getStatusDocuments',
        methodProperties: {
          Documents: [
            { DocumentNumber: '111', Phone: '380501112233' },
            { DocumentNumber: '222', Phone: '380501112233' },
          ],
        },
      }),
    );
  });

  it('getCities forwards FindByString and Limit', async () => {
    await service.getCities('Київ', 7);
    expect(http.post).toHaveBeenCalledWith(
      '',
      expect.objectContaining({
        modelName: 'Address',
        calledMethod: 'getCities',
        methodProperties: { FindByString: 'Київ', Limit: '7' },
      }),
    );
  });

  it('getWarehouses forwards city filters with defaults', async () => {
    await service.getWarehouses({ cityRef: 'abc' });
    expect(http.post).toHaveBeenCalledWith(
      '',
      expect.objectContaining({
        methodProperties: {
          CityRef: 'abc',
          CityName: '',
          FindByString: '',
          Limit: '50',
        },
      }),
    );
  });

  it('getDocumentPrice applies service/cargo defaults and stringifies numbers', async () => {
    await service.getDocumentPrice({
      citySender: 'S',
      cityRecipient: 'R',
      weight: 2,
      cost: 500,
    });
    expect(http.post).toHaveBeenCalledWith(
      '',
      expect.objectContaining({
        methodProperties: {
          CitySender: 'S',
          CityRecipient: 'R',
          Weight: '2',
          Cost: '500',
          ServiceType: 'WarehouseWarehouse',
          CargoType: 'Parcel',
          SeatsAmount: '1',
        },
      }),
    );
  });

  it('deleteWaybills sends DocumentRefs', async () => {
    await service.deleteWaybills(['ref1', 'ref2']);
    expect(http.post).toHaveBeenCalledWith(
      '',
      expect.objectContaining({
        modelName: 'InternetDocument',
        calledMethod: 'delete',
        methodProperties: { DocumentRefs: ['ref1', 'ref2'] },
      }),
    );
  });
});
