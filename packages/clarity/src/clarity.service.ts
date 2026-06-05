import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv } from '@ua-cli/core';
import { CLARITY_API_KEY_ENV } from './constants';

/**
 * Thin client over the Clarity Project API (Prozorro/EDR company analytics).
 *
 * Clarity is a query-based API: most endpoints are GET requests whose response
 * shape is method-specific, so the service stays deliberately generic. The API
 * key is applied two ways for compatibility — as the `Api-Key` header AND as the
 * `key` query parameter — because Clarity has accepted both over time. Verify the
 * exact auth + base URL + method names against Clarity's official API docs/GitHub.
 *
 * Credentials are read lazily (never in the constructor) so `--help` works
 * without configuration. Non-2xx responses are turned into ApiError by HttpClient.
 */
@Injectable()
export class ClarityService {
  constructor(private readonly http: HttpClient) {}

  /** Lazily read the API key so command discovery works without credentials. */
  private apiKey(): string {
    return requireEnv(CLARITY_API_KEY_ENV);
  }

  /** Auth header sent on every request. */
  private authHeaders(): Record<string, string> {
    return { 'Api-Key': this.apiKey() };
  }

  /**
   * Look up a company / legal entity by its EDR code (ЄДРПОУ).
   * Best-effort path: GET /edr/{code}. Verify against Clarity's docs.
   */
  async company<T = unknown>(code: string): Promise<T> {
    return this.http.get<T>(
      `edr/${encodeURIComponent(code)}`,
      { key: this.apiKey() },
      this.authHeaders(),
    );
  }

  /**
   * Generic query-method call: GET /?method=<name>&<...params> with the key
   * applied via header and query. `params` values are passed through as the
   * query string. This is the typed-light escape hatch for any documented method
   * (e.g. 'tender.ids', 'edr.info').
   */
  async method<T = unknown>(name: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(
      '',
      { method: name, ...this.toQuery(params), key: this.apiKey() },
      this.authHeaders(),
    );
  }

  /**
   * Fully generic raw request against an arbitrary path. `params` becomes the
   * query string; the key is applied via header and query. Read-only by design.
   */
  async call<T = unknown>(path: string, params: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(
      path,
      { ...this.toQuery(params), key: this.apiKey() },
      this.authHeaders(),
    );
  }

  /** Coerce arbitrary JSON props into HttpClient-acceptable query values. */
  private toQuery(params: Record<string, unknown>): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) {
        continue;
      }
      out[key] = typeof value === 'string' ? value : JSON.stringify(value);
    }
    return out;
  }
}
