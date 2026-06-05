import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { OPENDATABOT_API_KEY_ENV } from './constants';

/**
 * Thin client over the Opendatabot v3 API. Every request goes through
 * `request`, which lazily reads the API key and auto-injects it as the `apiKey`
 * query parameter required on every endpoint. Non-2xx responses are turned into
 * an ApiError by the shared HttpClient.
 */
@Injectable()
export class OpendatabotService {
  constructor(private readonly http: HttpClient) {}

  private apiKey(): string {
    return requireEnv(OPENDATABOT_API_KEY_ENV);
  }

  /** Build the query object with the apiKey auto-injected (apiKey wins on collision). */
  private withKey(query: Query = {}): Query {
    return { ...query, apiKey: this.apiKey() };
  }

  /**
   * Generic request used by the `call` escape hatch and every typed method.
   * `path` is baseUrl-relative; `query` is merged with the auto-injected apiKey.
   */
  async request<T = unknown>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    query: Query = {},
    body?: unknown,
  ): Promise<T> {
    return this.http.request<T>({
      method,
      path,
      query: this.withKey(query),
      body,
    });
  }

  /** GET /company/{code} — company by EDRPOU code. */
  async getCompany<T = unknown>(code: string): Promise<T> {
    return this.request<T>('GET', `company/${encodeURIComponent(code)}`);
  }

  /** GET /search?query=... — full-text registry search. */
  async search<T = unknown>(query: string, extra: Query = {}): Promise<T> {
    return this.request<T>('GET', 'search', { ...extra, query });
  }

  /** GET /registration-actions — registration changes. */
  async getRegistrationActions<T = unknown>(query: Query = {}): Promise<T> {
    return this.request<T>('GET', 'registration-actions', query);
  }

  /** GET /court-decisions — court data. */
  async getCourtDecisions<T = unknown>(query: Query = {}): Promise<T> {
    return this.request<T>('GET', 'court-decisions', query);
  }

  /** GET /vehicle — vehicle lookup. */
  async getVehicle<T = unknown>(query: Query = {}): Promise<T> {
    return this.request<T>('GET', 'vehicle', query);
  }

  /** GET /realty — realty lookup. */
  async getRealty<T = unknown>(query: Query = {}): Promise<T> {
    return this.request<T>('GET', 'realty', query);
  }

  /** GET /sanctions — sanctions lookup. */
  async getSanctions<T = unknown>(query: Query = {}): Promise<T> {
    return this.request<T>('GET', 'sanctions', query);
  }

  /** POST /subscriptions — create a subscription (WRITE). */
  async createSubscription<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.request<T>('POST', 'subscriptions', {}, body);
  }

  /** DELETE /subscriptions/{id} — remove a subscription (WRITE). */
  async deleteSubscription<T = unknown>(id: string): Promise<T> {
    return this.request<T>('DELETE', `subscriptions/${encodeURIComponent(id)}`);
  }
}
