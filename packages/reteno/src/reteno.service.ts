import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { RETENO_API_KEY_ENV } from './constants';

/**
 * Thin client over the Reteno mobile-marketing API. Every request carries the
 * `Authorization` header (the API key value as-is), read lazily from the
 * environment so `--help` works without credentials. Non-2xx responses are
 * turned into ApiError by HttpClient.
 */
@Injectable()
export class RetenoService {
  constructor(private readonly http: HttpClient) {}

  /** Per-request auth headers. Reads the key lazily (never at construction). */
  private authHeaders(): Record<string, string> {
    return { Authorization: requireEnv(RETENO_API_KEY_ENV) };
  }

  /** Create/update a contact in the marketing platform (write). */
  async updateContact(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/api/v1/contact', props, this.authHeaders());
  }

  /** Send a marketing event into the platform (write). */
  async sendEvent(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/api/v3/event', props, this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any Reteno
   * endpoint. GET/DELETE pass props as the query string; other methods send
   * props as the JSON body. The auth header is always applied.
   */
  async call(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    const usesQuery = method === 'GET' || method === 'DELETE';
    return this.http.request({
      method,
      path,
      query: usesQuery ? (props as Query) : undefined,
      body: usesQuery ? undefined : props,
      headers: this.authHeaders(),
    });
  }
}
