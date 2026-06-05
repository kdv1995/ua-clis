import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { YOUCONTROL_API_KEY_ENV } from './constants';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin, read-only client over the YouControl / YouScore counterparty
 * intelligence API.
 *
 * Auth: the account API key is sent as the `Authorization` request header
 * (preferred). The API also accepts it as an `apiKey` query parameter; both are
 * applied so a deployment configured either way keeps working. The key is read
 * lazily via requireEnv inside each call so `--help` works without credentials.
 *
 * Non-2xx responses are turned into ApiError automatically by HttpClient.
 *
 * NOTE: the exact host, endpoint paths, and auth header name are gated behind a
 * commercial contract + Swagger. Verify against your account before production.
 */
@Injectable()
export class YouControlService {
  constructor(private readonly http: HttpClient) {}

  private apiKey(): string {
    return requireEnv(YOUCONTROL_API_KEY_ENV);
  }

  /** Header carrying the API key (preferred auth channel). */
  private authHeaders(): Record<string, string> {
    return { Authorization: this.apiKey() };
  }

  /** Look up a company by its EDRPOU / registration code. */
  async company<T = unknown>(code: string): Promise<T> {
    return this.http.get<T>(
      `company/${encodeURIComponent(code)}`,
      { apiKey: this.apiKey() },
      this.authHeaders(),
    );
  }

  /** Free-text search for counterparties. */
  async search<T = unknown>(query: string): Promise<T> {
    return this.http.get<T>(
      'search',
      { query, apiKey: this.apiKey() },
      this.authHeaders(),
    );
  }

  /**
   * Generic, authenticated escape hatch for any documented endpoint. Auth is
   * applied as both the Authorization header and the `apiKey` query param;
   * caller-supplied params are merged on top.
   */
  async request<T = unknown>(
    method: string,
    path: string,
    params: Record<string, unknown> = {},
  ): Promise<T> {
    const upper = method.toUpperCase() as HttpMethod;
    const isBodyMethod = upper === 'POST' || upper === 'PUT' || upper === 'PATCH';
    return this.http.request<T>({
      method: upper,
      path,
      query: isBodyMethod ? { apiKey: this.apiKey() } : { ...(params as Query), apiKey: this.apiKey() },
      body: isBodyMethod ? params : undefined,
      headers: this.authHeaders(),
    });
  }
}
