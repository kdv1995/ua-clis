import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { KEYCRM_API_TOKEN_ENV } from './constants';

/** HTTP methods the generic KeyCRM client supports. */
export type KeyCrmMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the KeyCRM OpenAPI (v1).
 *
 * Every method funnels through `request`, which applies the Bearer auth header
 * and routes properties either into the query string (GET/DELETE) or the JSON
 * body (POST/PUT). Typed convenience methods cover the documented order, buyer,
 * product and pipeline endpoints; `call` is the generic escape hatch.
 */
@Injectable()
export class KeyCrmService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Build the auth headers, reading KEYCRM_API_TOKEN lazily so `--help` and
   * offline discovery work without credentials. Async by contract so callers
   * always await the (possibly credential-fetching) auth step.
   */
  private async authHeaders(): Promise<Record<string, string>> {
    return { Authorization: `Bearer ${requireEnv(KEYCRM_API_TOKEN_ENV)}` };
  }

  /**
   * Generic request. GET/DELETE route `props` into the query string; all other
   * methods send `props` as a JSON body. Auth headers are always applied.
   */
  async request<T = unknown>(
    method: KeyCrmMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const headers = await this.authHeaders();
    if (method === 'GET') {
      return this.http.get<T>(path, props as Query, headers);
    }
    if (method === 'DELETE') {
      return this.http.delete<T>(path, props as Query, headers);
    }
    if (method === 'PUT') {
      return this.http.put<T>(path, props, headers);
    }
    return this.http.post<T>(path, props, headers);
  }

  /** List orders (GET /order). Query: limit, page, filter[...]. */
  orders<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/order', props);
  }

  /** Fetch a single order by id (GET /order/{id}). */
  order<T = unknown>(id: string): Promise<T> {
    return this.request<T>('GET', `/order/${id}`);
  }

  /** List buyers (GET /buyer). */
  buyers<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/buyer', props);
  }

  /** List products (GET /products). */
  products<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/products', props);
  }

  /** List pipeline cards (GET /pipelines/cards). */
  cards<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/pipelines/cards', props);
  }

  /** Create an order (POST /order). Chargeable write — gate behind --confirm. */
  createOrder<T = unknown>(props: Record<string, unknown>): Promise<T> {
    return this.request<T>('POST', '/order', props);
  }

  /** Generic escape hatch exposed directly to the `call` command. */
  call<T = unknown>(
    method: KeyCrmMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    return this.request<T>(method, path, props);
  }
}
