import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { HOTLINE_TOKEN_ENV } from './constants';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the Hotline.ua merchant Auction Bids API.
 *
 * Auth is a query param on every request: auth_token is mandatory and read
 * lazily (so --help works without credentials). It is merged into the query by
 * `withAuth`, so individual endpoint methods never deal with the token. This is
 * a bid-management API only — there is no public product-catalog read endpoint.
 * Non-2xx responses are turned into ApiError by HttpClient automatically.
 */
@Injectable()
export class HotlineService {
  constructor(private readonly http: HttpClient) {}

  /** Build the auth query, merging caller-supplied params on top. */
  private withAuth(props: Query = {}): Query {
    return { auth_token: requireEnv(HOTLINE_TOKEN_ENV), ...props };
  }

  /** GET /bids/ — current bids. */
  async bids<T = unknown>(props: Query = {}): Promise<T> {
    return this.http.get<T>('/bids/', this.withAuth(props));
  }

  /** GET /offers/advices — recommended bids. */
  async advices<T = unknown>(props: Query = {}): Promise<T> {
    return this.http.get<T>('/offers/advices', this.withAuth(props));
  }

  /** POST /bids/ — set bids (write). auth_token stays in the query. */
  async setBid<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.request<T>({
      method: 'POST',
      path: '/bids/',
      query: this.withAuth(),
      body: { ...props },
    });
  }

  /** DELETE /bids/{id} — remove a bid (write). */
  async deleteBid<T = unknown>(id: string): Promise<T> {
    return this.http.request<T>({
      method: 'DELETE',
      path: `/bids/${encodeURIComponent(id)}`,
      query: this.withAuth(),
    });
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any endpoint.
   * For GET/DELETE the JSON props become query params; for POST/PUT they are
   * sent as the JSON body. auth_token is always injected into the query.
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
      query: isBodyMethod ? this.withAuth() : this.withAuth(props as Query),
      body: isBodyMethod ? props : undefined,
    });
  }
}
