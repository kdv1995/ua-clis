import { Injectable } from '@nestjs/common';
import { ConfigError, HttpClient, Query, requireEnv } from '@ua-cli/core';
import { MONOBANK_PERSONAL_TOKEN_ENV } from './constants';

/** HTTP methods accepted by the generic `call` escape hatch. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';
const METHODS: readonly HttpMethod[] = ['GET', 'POST', 'PUT', 'DELETE'];

/**
 * Thin client over the monobank Personal API (distinct from the acquiring /
 * Merchant API). Authenticated endpoints carry the `X-Token` header, read lazily
 * from the environment so `--help` works without credentials. The /bank/currency
 * endpoint is public and is called WITHOUT the token. Non-2xx responses are
 * turned into ApiError by HttpClient.
 */
@Injectable()
export class MonobankPersonalService {
  constructor(private readonly http: HttpClient) {}

  /** Per-request auth headers. Reads the token lazily (never at construction). */
  private authHeaders(): Record<string, string> {
    return { 'X-Token': requireEnv(MONOBANK_PERSONAL_TOKEN_ENV) };
  }

  /** Client info: accounts and jars for the token owner. */
  async clientInfo(): Promise<unknown> {
    return this.http.get('/personal/client-info', undefined, this.authHeaders());
  }

  /**
   * Account statement for a time window. `account` is the account id ('0' = the
   * default account); `from`/`to` are UTC Unix seconds. Both the account and the
   * timestamps are URL-encoded into the path.
   */
  async statement(account: string, from: number, to: number): Promise<unknown> {
    const path =
      `/personal/statement/${encodeURIComponent(account)}` +
      `/${encodeURIComponent(String(from))}/${encodeURIComponent(String(to))}`;
    return this.http.get(path, undefined, this.authHeaders());
  }

  /**
   * Public currency rates. This endpoint is unauthenticated — it must NOT send
   * the X-Token header, so no auth is attached here.
   */
  async currency(): Promise<unknown> {
    return this.http.get('/bank/currency');
  }

  /** Register a webhook URL for statement push notifications (write). */
  async setWebhook(url: string): Promise<unknown> {
    return this.http.post('/personal/webhook', { webHookUrl: url }, this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any personal
   * endpoint. GET/DELETE pass props as the query string; other methods send
   * props as the JSON body. The auth header is always applied.
   */
  async call(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    if (!METHODS.includes(method)) {
      throw new ConfigError(
        `Unsupported HTTP method '${method}'. Use one of: ${METHODS.join(', ')}.`,
      );
    }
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
