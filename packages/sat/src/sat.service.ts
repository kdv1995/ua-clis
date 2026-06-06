import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { SAT_API_KEY_ENV } from './constants';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the SAT (Transport Company SAT) courier API. All endpoints
 * live under /clients/api/.
 *
 * Auth is the personal SAT_API_KEY, read lazily (so --help works without
 * credentials) and injected per HTTP method: as the `apiKey` query param on
 * GET/DELETE, and merged into the JSON body on POST/PUT. Endpoint methods never
 * deal with credentials directly — `authQuery` / `authBody` add them. Non-2xx
 * responses are turned into ApiError by HttpClient automatically.
 *
 * Concrete method paths follow the SAT developer portal
 * (https://www.sat.ua/clients/api/methods/); verify them there before
 * production use, and reach untyped methods via the generic `call`.
 */
@Injectable()
export class SatService {
  constructor(private readonly http: HttpClient) {}

  private apiKey(): string {
    return requireEnv(SAT_API_KEY_ENV);
  }

  /** Build the credential query (GET/DELETE), merging caller params on top. */
  private authQuery(extra: Query = {}): Query {
    return { apiKey: this.apiKey(), ...extra };
  }

  /** Build the credential body (POST/PUT), merging caller props on top. */
  private authBody(extra: Record<string, unknown> = {}): Record<string, unknown> {
    return { apiKey: this.apiKey(), ...extra };
  }

  /** GET /clients/api/cities — reference data (cities/branches). */
  async references<T = unknown>(props: Query = {}): Promise<T> {
    return this.http.get<T>('/clients/api/cities', this.authQuery(props));
  }

  /** POST /clients/api/calculate — delivery cost calculation. */
  async calculate<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.request<T>({
      method: 'POST',
      path: '/clients/api/calculate',
      body: this.authBody(props),
    });
  }

  /** GET /clients/api/tracking — track a shipment by its number. */
  async tracking<T = unknown>(number: string): Promise<T> {
    return this.http.get<T>('/clients/api/tracking', this.authQuery({ number }));
  }

  /** POST /clients/api/waybill — create a waybill (chargeable write). */
  async createWaybill<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.request<T>({
      method: 'POST',
      path: '/clients/api/waybill',
      body: this.authBody(props),
    });
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any endpoint.
   * Credentials are injected by method: GET/DELETE carry the JSON props as
   * query params (with apiKey added); POST/PUT send the props as the JSON body
   * (with apiKey merged in). Covers methods not exposed as a typed command.
   */
  async call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const isBodyMethod = method === 'POST' || method === 'PUT';
    return this.http.request<T>({
      method,
      path,
      query: isBodyMethod ? undefined : this.authQuery(props as Query),
      body: isBodyMethod ? this.authBody(props) : undefined,
    });
  }
}
