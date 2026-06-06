import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { REMONLINE_API_KEY_ENV } from './constants';

/** HTTP methods the generic RemOnline client supports. */
export type RemOnlineMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the RemOnline API.
 *
 * Every method funnels through `request`, which applies the Bearer auth header
 * and routes properties either into the query string (GET/DELETE) or the JSON
 * body (POST/PUT). Typed convenience methods cover the documented work-order,
 * client and lead endpoints; `call` is the generic escape hatch.
 *
 * Note: RemOnline historically used a `/token/new?api_key=` exchange flow that
 * returns a short-lived token. This client assumes Bearer auth; if an account
 * still uses token-exchange, the generic `call` command covers that path.
 */
@Injectable()
export class RemOnlineService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Build the auth headers, reading REMONLINE_API_KEY lazily so `--help` and
   * offline discovery work without credentials. Async by contract so callers
   * always await the (possibly credential-fetching) auth step.
   */
  private async authHeaders(): Promise<Record<string, string>> {
    return { Authorization: `Bearer ${requireEnv(REMONLINE_API_KEY_ENV)}` };
  }

  /**
   * Generic request. GET/DELETE route `props` into the query string; all other
   * methods send `props` as a JSON body. Auth headers are always applied.
   */
  async request<T = unknown>(
    method: RemOnlineMethod,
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

  /** List work orders (GET /orders/). Query: page, branch_id, ... */
  orders<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/orders/', props);
  }

  /** Fetch a single work order by id (GET /orders/{id}). */
  order<T = unknown>(id: string): Promise<T> {
    return this.request<T>('GET', `/orders/${id}`);
  }

  /** List clients (GET /clients/). */
  clients<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/clients/', props);
  }

  /** List leads (GET /leads/). */
  leads<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/leads/', props);
  }

  /** Create a lead (POST /leads/). Stateful write — gate behind --confirm. */
  createLead<T = unknown>(props: Record<string, unknown>): Promise<T> {
    return this.request<T>('POST', '/leads/', props);
  }

  /** Generic escape hatch exposed directly to the `call` command. */
  call<T = unknown>(
    method: RemOnlineMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    return this.request<T>(method, path, props);
  }
}
