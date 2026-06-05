import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, getEnv, requireEnv, type Query } from '@ua-cli/core';
import {
  ROZETKA_PASSWORD_ENV,
  ROZETKA_TOKEN_ENV,
  ROZETKA_USERNAME_ENV,
} from './constants';

/** Login response. The token may be at the top level or nested under `content`. */
export interface LoginResponse {
  access_token?: string;
  content?: { access_token?: string };
}

export interface ItemsSearchParams {
  page?: number;
  itemActive?: number;
  sort?: string;
  productName?: string;
  findByText?: string;
  catalogId?: string;
  priceFrom?: number;
  priceTo?: number;
}

/** A purchase line for an order update; either `id` or `item_id` plus quantity. */
export type PurchaseUpdate =
  | { id: number | string; quantity: number }
  | { item_id: number | string; quantity: number };

/**
 * Thin client over the Rozetka Marketplace seller API.
 *
 * Auth is token-based: either ROZETKA_TOKEN holds a pre-issued 24h Bearer
 * token, or we log in with ROZETKA_USERNAME + ROZETKA_PASSWORD (password is
 * base64-encoded in the body) and cache the returned access_token on the
 * instance for the lifetime of the process. Credentials are read lazily inside
 * `token()` so `--help` works without any env configured.
 */
@Injectable()
export class RozetkaService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /** POST /sites — exchange username + base64(password) for an access_token. */
  async login(): Promise<string> {
    const username = requireEnv(ROZETKA_USERNAME_ENV);
    const password = requireEnv(ROZETKA_PASSWORD_ENV);
    const res = await this.http.post<LoginResponse>('sites', {
      username,
      password: Buffer.from(password).toString('base64'),
    });
    const accessToken = res?.access_token ?? res?.content?.access_token;
    if (!accessToken) {
      throw new ApiError('Rozetka login did not return an access_token', 401, res, {
        method: 'POST',
        url: 'sites',
      });
    }
    this.cachedToken = accessToken;
    return accessToken;
  }

  /**
   * Resolve a Bearer token: prefer ROZETKA_TOKEN, otherwise the cached login
   * token, otherwise perform a login and cache it.
   */
  async token(): Promise<string> {
    const envToken = getEnv(ROZETKA_TOKEN_ENV);
    if (envToken) {
      return envToken;
    }
    if (this.cachedToken) {
      return this.cachedToken;
    }
    return this.login();
  }

  /** Build the Authorization header for authenticated calls. */
  private async authHeaders(): Promise<Record<string, string>> {
    const token = await this.token();
    return { Authorization: `Bearer ${token}` };
  }

  /** POST /sites/logout — invalidate the current session token. */
  async logout(): Promise<unknown> {
    return this.http.post('sites/logout', undefined, await this.authHeaders());
  }

  /** GET /markets/business-types — reference list of seller business types. */
  async getBusinessTypes(): Promise<unknown> {
    return this.http.get('markets/business-types', undefined, await this.authHeaders());
  }

  /** GET /items/search — paginated item catalogue search with filters. */
  async searchItems(params: ItemsSearchParams = {}): Promise<unknown> {
    const query = {
      page: params.page,
      item_active: params.itemActive,
      sort: params.sort,
      product_name: params.productName,
      find_by_text: params.findByText,
      catalog_id: params.catalogId,
      priceFrom: params.priceFrom,
      priceTo: params.priceTo,
    };
    return this.http.get('items/search', query, await this.authHeaders());
  }

  /** GET /orders/{id} — fetch a single order. */
  async getOrder(id: string): Promise<unknown> {
    return this.http.get(`orders/${id}`, undefined, await this.authHeaders());
  }

  /** PUT /orders/{id} — edit an order's purchase lines (chargeable write). */
  async updateOrder(id: string, body: Record<string, unknown>): Promise<unknown> {
    return this.http.put(`orders/${id}`, body, await this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary authenticated request against
   * any endpoint with a raw JSON body/query.
   */
  async call(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    const headers = await this.authHeaders();
    if (method === 'GET' || method === 'DELETE') {
      return this.http.request({ method, path, query: props as Query, headers });
    }
    return this.http.request({ method, path, body: props, headers });
  }
}
