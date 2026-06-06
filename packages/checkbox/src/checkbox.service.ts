import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, getEnv, requireEnv, type Query } from '@ua-cli/core';
import {
  CHECKBOX_CLIENT_NAME_ENV,
  CHECKBOX_DEFAULT_CLIENT_NAME,
  CHECKBOX_LICENSE_KEY_ENV,
  CHECKBOX_LOGIN_ENV,
  CHECKBOX_PASSWORD_ENV,
  CHECKBOX_PIN_ENV,
  CHECKBOX_TOKEN_ENV,
} from './constants';

/** Response of POST /api/v1/cashier/signin (and /signinPinCode). */
export interface SigninResponse {
  access_token?: string;
}

/**
 * Thin client over the Checkbox ПРРО (fiscalization) API.
 *
 * Auth is token-based, like Rozetka: either CHECKBOX_TOKEN holds a pre-issued
 * Bearer token, or we sign in with CHECKBOX_LOGIN + CHECKBOX_PASSWORD (or
 * CHECKBOX_PIN via signinPinCode) and cache the returned access_token on the
 * instance for the lifetime of the process.
 *
 * Every request — authenticated or not — carries the X-Client-Name and
 * X-License-Key headers (monobank-style custom headers); authenticated requests
 * additionally carry Authorization: Bearer <token>. All credentials are read
 * lazily so `--help` works without any env configured.
 */
@Injectable()
export class CheckboxService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /** Resolve the X-Client-Name value (defaults to ua-cli/0.1). */
  private clientName(): string {
    return getEnv(CHECKBOX_CLIENT_NAME_ENV) ?? CHECKBOX_DEFAULT_CLIENT_NAME;
  }

  /**
   * Headers sent on every request: the client name and the licence key. The
   * licence key is required (read lazily) so unauthenticated discovery still
   * fails loudly when it is missing.
   */
  private baseHeaders(): Record<string, string> {
    return {
      'X-Client-Name': this.clientName(),
      'X-License-Key': requireEnv(CHECKBOX_LICENSE_KEY_ENV),
    };
  }

  /**
   * POST /api/v1/cashier/signin (or /signinPinCode when CHECKBOX_PIN is set) —
   * exchange credentials for an access_token, which is cached on the instance.
   */
  async signin(): Promise<string> {
    const pin = getEnv(CHECKBOX_PIN_ENV);
    const path = pin
      ? '/api/v1/cashier/signinPinCode'
      : '/api/v1/cashier/signin';
    const body = pin
      ? { pin_code: pin }
      : {
          login: requireEnv(CHECKBOX_LOGIN_ENV),
          password: requireEnv(CHECKBOX_PASSWORD_ENV),
        };
    const res = await this.http.post<SigninResponse>(path, body, this.baseHeaders());
    const accessToken = res?.access_token;
    if (!accessToken) {
      throw new ApiError('Checkbox signin did not return an access_token', 401, res, {
        method: 'POST',
        url: path,
      });
    }
    this.cachedToken = accessToken;
    return accessToken;
  }

  /**
   * Resolve a Bearer token: prefer CHECKBOX_TOKEN, otherwise the cached signin
   * token, otherwise perform a signin and cache it.
   */
  async token(): Promise<string> {
    const envToken = getEnv(CHECKBOX_TOKEN_ENV);
    if (envToken) {
      return envToken;
    }
    if (this.cachedToken) {
      return this.cachedToken;
    }
    return this.signin();
  }

  /** Headers for authenticated calls: base headers + Authorization: Bearer. */
  private async authHeaders(): Promise<Record<string, string>> {
    const token = await this.token();
    return { ...this.baseHeaders(), Authorization: `Bearer ${token}` };
  }

  /** GET /api/v1/cashier/me — the signed-in cashier's profile. */
  async me(): Promise<unknown> {
    return this.http.get('/api/v1/cashier/me', undefined, await this.authHeaders());
  }

  /** GET /api/v1/shifts — list shifts (optional filters/pagination via props). */
  async shifts(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get('/api/v1/shifts', props as Query, await this.authHeaders());
  }

  /** POST /api/v1/shifts — open a shift (fiscal write). */
  async openShift(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.post('/api/v1/shifts', props, await this.authHeaders());
  }

  /** POST /api/v1/receipts/sell — register a fiscal sell receipt (write/charge). */
  async sellReceipt(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/api/v1/receipts/sell', props, await this.authHeaders());
  }

  /** GET /api/v1/receipts — list receipts (optional filters/pagination via props). */
  async receipts(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get('/api/v1/receipts', props as Query, await this.authHeaders());
  }

  /** GET /api/v1/reports — list/aggregate reports (optional filters via props). */
  async reports(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get('/api/v1/reports', props as Query, await this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary authenticated request against any
   * endpoint. GET/DELETE pass props as the query string; other methods send
   * props as the JSON body. The base + auth headers are always applied.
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
      headers: await this.authHeaders(),
    });
  }
}
