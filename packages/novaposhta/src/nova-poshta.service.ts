import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, requireEnv } from '@ua-cli/core';
import { NOVA_POSHTA_API_KEY_ENV } from './constants';

/** Standard Nova Poshta API 2.0 response envelope. */
export interface NovaPoshtaResponse<T = unknown> {
  success: boolean;
  data: T[];
  errors: string[];
  warnings: unknown[];
  info: unknown[];
  messageCodes?: string[];
  errorCodes?: string[];
  warningCodes?: string[];
  infoCodes?: string[];
}

export interface PriceParams {
  citySender: string;
  cityRecipient: string;
  weight: number;
  cost: number;
  serviceType?: string;
  cargoType?: string;
  seatsAmount?: number;
}

export interface DocumentListParams {
  dateTimeFrom?: string;
  dateTimeTo?: string;
  page?: number;
  getFullList?: boolean;
}

/**
 * Thin client over the Nova Poshta API 2.0. Every method funnels through
 * `call`, which builds the {apiKey, modelName, calledMethod, methodProperties}
 * envelope and turns `success: false` responses into an ApiError so failures
 * surface uniformly.
 */
@Injectable()
export class NovaPoshtaService {
  constructor(private readonly http: HttpClient) {}

  private apiKey(): string {
    return requireEnv(NOVA_POSHTA_API_KEY_ENV);
  }

  async call<T = unknown>(
    modelName: string,
    calledMethod: string,
    methodProperties: Record<string, unknown> = {},
  ): Promise<NovaPoshtaResponse<T>> {
    const res = await this.http.post<NovaPoshtaResponse<T>>('', {
      apiKey: this.apiKey(),
      modelName,
      calledMethod,
      methodProperties,
    });
    if (!res || res.success === false) {
      const message =
        res && res.errors && res.errors.length > 0
          ? res.errors.join('; ')
          : `Nova Poshta ${modelName}/${calledMethod} request was not successful`;
      throw new ApiError(message, 422, res, {
        method: 'POST',
        url: `${modelName}/${calledMethod}`,
      });
    }
    return res;
  }

  track(documentNumbers: string[], phone?: string): Promise<NovaPoshtaResponse> {
    return this.call('TrackingDocument', 'getStatusDocuments', {
      Documents: documentNumbers.map((n) => ({ DocumentNumber: n, Phone: phone ?? '' })),
    });
  }

  getCities(find?: string, limit = 20): Promise<NovaPoshtaResponse> {
    return this.call('Address', 'getCities', {
      FindByString: find ?? '',
      Limit: String(limit),
    });
  }

  searchSettlements(find: string, limit = 20): Promise<NovaPoshtaResponse> {
    return this.call('Address', 'searchSettlements', {
      CityName: find,
      Limit: String(limit),
    });
  }

  getWarehouses(params: {
    cityRef?: string;
    cityName?: string;
    find?: string;
    limit?: number;
  }): Promise<NovaPoshtaResponse> {
    return this.call('Address', 'getWarehouses', {
      CityRef: params.cityRef ?? '',
      CityName: params.cityName ?? '',
      FindByString: params.find ?? '',
      Limit: String(params.limit ?? 50),
    });
  }

  getDocumentPrice(params: PriceParams): Promise<NovaPoshtaResponse> {
    return this.call('InternetDocument', 'getDocumentPrice', {
      CitySender: params.citySender,
      CityRecipient: params.cityRecipient,
      Weight: String(params.weight),
      Cost: String(params.cost),
      ServiceType: params.serviceType ?? 'WarehouseWarehouse',
      CargoType: params.cargoType ?? 'Parcel',
      SeatsAmount: String(params.seatsAmount ?? 1),
    });
  }

  getDocumentList(params: DocumentListParams): Promise<NovaPoshtaResponse> {
    return this.call('InternetDocument', 'getDocumentList', {
      DateTimeFrom: params.dateTimeFrom ?? '',
      DateTimeTo: params.dateTimeTo ?? '',
      Page: String(params.page ?? 1),
      GetFullList: params.getFullList ? '1' : '0',
    });
  }

  createWaybill(methodProperties: Record<string, unknown>): Promise<NovaPoshtaResponse> {
    return this.call('InternetDocument', 'save', methodProperties);
  }

  deleteWaybills(documentRefs: string[]): Promise<NovaPoshtaResponse> {
    return this.call('InternetDocument', 'delete', { DocumentRefs: documentRefs });
  }
}
