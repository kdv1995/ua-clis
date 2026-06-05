import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, getEnv, requireEnv } from '@ua-cli/core';
import {
  HOROSHOP_DOMAIN_ENV,
  HOROSHOP_LOGIN_ENV,
  HOROSHOP_PASSWORD_ENV,
  HOROSHOP_TOKEN_ENV,
} from './constants';

/** Login response envelope — token may be nested under `response` or top-level. */
export interface LoginResponse {
  response?: { token?: string };
  token?: string;
}

/**
 * Thin client over the Horoshop / Cartum store API.
 *
 * Auth model: every authenticated endpoint is a POST whose JSON body carries a
 * `token` field. The token comes from HOROSHOP_TOKEN if set; otherwise we POST
 * credentials to /auth/ once and cache the returned token on the instance.
 *
 * All credentials/domain are read lazily (never in the constructor) so `--help`
 * works without configuration.
 */
@Injectable()
export class HoroshopService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /** Fail loud if the store domain (used as the HttpClient baseUrl) is unset. */
  private requireDomain(): void {
    requireEnv(HOROSHOP_DOMAIN_ENV);
  }

  /**
   * Resolve an auth token: prefer HOROSHOP_TOKEN, otherwise log in with
   * HOROSHOP_LOGIN/HOROSHOP_PASSWORD and cache the token for this process.
   */
  async token(): Promise<string> {
    const fromEnv = getEnv(HOROSHOP_TOKEN_ENV);
    if (fromEnv) {
      return fromEnv;
    }
    if (this.cachedToken) {
      return this.cachedToken;
    }
    this.cachedToken = await this.login();
    return this.cachedToken;
  }

  /** POST /auth/ with credentials and extract the token from the response. */
  async login(): Promise<string> {
    this.requireDomain();
    const login = requireEnv(HOROSHOP_LOGIN_ENV);
    const password = requireEnv(HOROSHOP_PASSWORD_ENV);
    const res = await this.http.post<LoginResponse>('auth/', { login, password });
    const token = res?.response?.token ?? res?.token;
    if (!token) {
      throw new ApiError('Horoshop login did not return a token', 422, res, {
        method: 'POST',
        url: 'auth/',
      });
    }
    return token;
  }

  /**
   * POST to an authenticated endpoint, injecting the resolved token into the
   * JSON body alongside the caller-supplied payload.
   */
  async call<T = unknown>(
    path: string,
    body: Record<string, unknown> = {},
  ): Promise<T> {
    this.requireDomain();
    const token = await this.token();
    return this.http.post<T>(path, { token, ...body });
  }

  exportProducts(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.call('export/products/', props);
  }

  exportUsers(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.call('users/export/', props);
  }

  getOrders(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.call('orders/get/', props);
  }

  saveOrders(props: Record<string, unknown>): Promise<unknown> {
    return this.call('orders/save/', props);
  }

  importProducts(props: Record<string, unknown>): Promise<unknown> {
    return this.call('import/products/', props);
  }
}
