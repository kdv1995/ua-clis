import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { SALESDRIVE_FORM_KEY_ENV } from './constants';

/** HTTP methods the generic SalesDrive client supports. */
export type SalesDriveMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the SalesDrive e-commerce CRM API.
 *
 * SalesDrive authenticates each request with a "form" key injected into the
 * JSON body as `{ form: <key>, ... }`. The key is read lazily via requireEnv so
 * `--help` and offline discovery work without credentials. The documented
 * endpoints are POST-only; `request`/`call` also support GET/DELETE (query) and
 * PUT (body) for the generic escape hatch, injecting `form` on body methods.
 */
@Injectable()
export class SalesDriveService {
  constructor(private readonly http: HttpClient) {}

  /** Read the "form" API key lazily (never in a constructor). */
  private formKey(): string {
    return requireEnv(SALESDRIVE_FORM_KEY_ENV);
  }

  /** List orders (POST /api/order/list/). Body: { form, page?, filter? }. */
  async orders<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.post<T>('/api/order/list/', { form: this.formKey(), ...props });
  }

  /** Fetch a single order by id (POST /api/order/get/). Body: { form, id }. */
  async order<T = unknown>(id: string): Promise<T> {
    return this.http.post<T>('/api/order/get/', { form: this.formKey(), id });
  }

  /**
   * Create an order (POST /api/order/add/). Chargeable write — gate behind
   * --confirm. Body: { form, getResultData: 1, data: {...} }.
   */
  async orderAdd<T = unknown>(data: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('/api/order/add/', {
      form: this.formKey(),
      getResultData: 1,
      data,
    });
  }

  /**
   * Generic escape hatch. GET/DELETE route `props` into the query string; POST/PUT
   * send `props` as a JSON body with the `form` key injected (writes are
   * authenticated via the body). Covers endpoints not exposed as a typed command.
   */
  async call<T = unknown>(
    method: SalesDriveMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    if (method === 'GET') {
      return this.http.get<T>(path, props as Query);
    }
    if (method === 'DELETE') {
      return this.http.delete<T>(path, props as Query);
    }
    const body = { form: this.formKey(), ...props };
    if (method === 'PUT') {
      return this.http.put<T>(path, body);
    }
    return this.http.post<T>(path, body);
  }
}
