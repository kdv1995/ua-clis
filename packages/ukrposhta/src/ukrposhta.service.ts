import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv } from '@ua-cli/core';
import { UKRPOSHTA_BEARER_ENV, UKRPOSHTA_TOKEN_ENV } from './constants';

/** HTTP method accepted by the generic `call` escape hatch. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the Ukrposhta eCom API.
 *
 * Auth is applied per-request: the Bearer token is read lazily from the
 * environment (so `--help` works without credentials) and sent as an
 * `Authorization: Bearer <token>` header. Endpoints that operate on a
 * counterparty additionally take the counterparty token as a `?token=` query
 * param, also read lazily. Non-2xx responses become ApiError inside HttpClient.
 */
@Injectable()
export class UkrposhtaService {
  constructor(private readonly http: HttpClient) {}

  /** Authorization header built lazily from UKRPOSHTA_BEARER. */
  private authHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${requireEnv(UKRPOSHTA_BEARER_ENV)}` };
  }

  /** Counterparty token read lazily from UKRPOSHTA_TOKEN. */
  private counterpartyToken(): string {
    return requireEnv(UKRPOSHTA_TOKEN_ENV);
  }

  /** GET /doc — latest docs text. */
  async getDoc<T = unknown>(): Promise<T> {
    return this.http.get<T>('doc', undefined, this.authHeaders());
  }

  /** GET /api-docs — Swagger JSON. */
  async getApiDocs<T = unknown>(): Promise<T> {
    return this.http.get<T>('api-docs', undefined, this.authHeaders());
  }

  /** GET /addresses/{addressId}. */
  async getAddress<T = unknown>(addressId: string): Promise<T> {
    return this.http.get<T>(`addresses/${encodeURIComponent(addressId)}`, undefined, this.authHeaders());
  }

  /** POST /addresses — create address. */
  async createAddress<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('addresses', body, this.authHeaders());
  }

  /** POST /clients — create client. */
  async createClient<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('clients', body, this.authHeaders());
  }

  /** POST /shipments — create shipment (chargeable). */
  async createShipment<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('shipments', body, this.authHeaders());
  }

  /** GET /shipments/{shipmentUuid}. */
  async getShipment<T = unknown>(shipmentUuid: string): Promise<T> {
    return this.http.get<T>(
      `shipments/${encodeURIComponent(shipmentUuid)}`,
      undefined,
      this.authHeaders(),
    );
  }

  /** POST /shipment-groups — create shipment group. */
  async createShipmentGroup<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('shipment-groups', body, this.authHeaders());
  }

  /**
   * GET /shipment-groups/{shipmentGroupUuid}/shipments-count?token={token}.
   * Requires the counterparty token as a query param.
   */
  async getShipmentGroupCount<T = unknown>(shipmentGroupUuid: string): Promise<T> {
    return this.http.get<T>(
      `shipment-groups/${encodeURIComponent(shipmentGroupUuid)}/shipments-count`,
      { token: this.counterpartyToken() },
      this.authHeaders(),
    );
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any eCom path
   * with raw JSON properties. The Bearer auth header is always applied.
   */
  async call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const sendsBody = method === 'POST' || method === 'PUT';
    return this.http.request<T>({
      method,
      path,
      query: sendsBody ? undefined : (props as Record<string, string | number | boolean>),
      body: sendsBody ? props : undefined,
      headers: this.authHeaders(),
    });
  }
}
