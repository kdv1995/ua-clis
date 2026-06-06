import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { RINGOSTAT_API_KEY_ENV } from './constants';

/** HTTP methods the generic Ringostat client supports. */
export type RingostatMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin client over the Ringostat API.
 *
 * Ringostat authenticates each request by a per-project key carried in the
 * payload as `auth_key` (not an Authorization header). The key is read lazily
 * via requireEnv so `--help` and offline discovery work without credentials.
 *
 * Typed methods cover call-log export (`calls`) and the callback /
 * connect-two-numbers write (`callback`); `call` is the generic escape hatch.
 */
@Injectable()
export class RingostatService {
  constructor(private readonly http: HttpClient) {}

  /** Read the per-project auth key lazily (never at construction time). */
  private key(): string {
    return requireEnv(RINGOSTAT_API_KEY_ENV);
  }

  /**
   * Export the call log (POST /calls/list). `props` carries the report window
   * and filters, e.g. { date_from, date_to, ... }; `auth_key` is injected.
   */
  async calls<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.post<T>('/calls/list', { auth_key: this.key(), ...props });
  }

  /**
   * Initiate a callback / connect-two-numbers call. This places a real phone
   * call, so the command layer gates it behind --confirm. `props` carries the
   * two numbers (and any account-specific fields); `auth_key` is injected.
   */
  async callback<T = unknown>(props: Record<string, unknown>): Promise<T> {
    return this.http.post<T>('/callback', { auth_key: this.key(), ...props });
  }

  /**
   * Generic escape hatch: call any Ringostat endpoint with any method. For
   * GET/DELETE the props (plus `auth_key`) are sent as the query string; for
   * POST/PUT/PATCH they are sent as the JSON body. The auth key always travels
   * with the request.
   */
  async call<T = unknown>(
    method: RingostatMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const usesQuery = method === 'GET' || method === 'DELETE';
    const payload = { auth_key: this.key(), ...props };
    return this.http.request<T>({
      method,
      path,
      query: usesQuery ? (payload as Query) : undefined,
      body: usesQuery ? undefined : payload,
    });
  }
}
