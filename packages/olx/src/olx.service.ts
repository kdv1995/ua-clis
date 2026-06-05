import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, Query, getEnv, requireEnv } from '@ua-cli/core';
import {
  OLX_ACCESS_TOKEN_ENV,
  OLX_API_VERSION,
  OLX_CLIENT_ID_ENV,
  OLX_CLIENT_SECRET_ENV,
  OLX_TOKEN_URL,
} from './constants';

/** OAuth2 token response from the client_credentials grant. */
export interface OlxTokenResponse {
  access_token: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
}

export interface AdvertListParams {
  offset?: number;
  limit?: number;
  categoryId?: number;
  status?: string;
}

export interface MessageListParams {
  offset?: number;
  limit?: number;
}

export type AdvertCommand = 'activate' | 'deactivate' | 'finish';

/**
 * Thin client over the OLX Partner API.
 *
 * Authentication is OAuth2: either a pre-issued OLX_ACCESS_TOKEN is used
 * directly, or a token is minted lazily via the client_credentials grant and
 * cached on the instance. Every authenticated request carries
 * `Authorization: Bearer {token}` and `Version: 2.0`. Credentials are read
 * lazily (never in the constructor) so `--help` works without configuration.
 */
@Injectable()
export class OlxService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /** Resolve a bearer token: explicit env token, cached token, or freshly minted. */
  async token(): Promise<string> {
    const explicit = getEnv(OLX_ACCESS_TOKEN_ENV);
    if (explicit) {
      return explicit;
    }
    if (this.cachedToken) {
      return this.cachedToken;
    }
    const clientId = requireEnv(OLX_CLIENT_ID_ENV);
    const clientSecret = requireEnv(OLX_CLIENT_SECRET_ENV);
    const res = await this.http.request<OlxTokenResponse>({
      method: 'POST',
      path: OLX_TOKEN_URL,
      body: {
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
        scope: 'v2 read write',
      },
    });
    if (!res || !res.access_token) {
      throw new ApiError('OLX token endpoint did not return an access_token', 401, res, {
        method: 'POST',
        url: OLX_TOKEN_URL,
      });
    }
    this.cachedToken = res.access_token;
    return res.access_token;
  }

  /**
   * Generic authenticated request against the OLX Partner API. Resolves a
   * bearer token, attaches the Authorization + Version headers, and delegates
   * to the shared HttpClient (which throws ApiError on any non-2xx response).
   * Used by the `call` escape-hatch command and every typed method below.
   */
  async call<T = unknown>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    options: { query?: Query; body?: unknown } = {},
  ): Promise<T> {
    const token = await this.token();
    return this.http.request<T>({
      method,
      path,
      query: options.query,
      body: options.body,
      headers: {
        Authorization: `Bearer ${token}`,
        Version: OLX_API_VERSION,
      },
    });
  }

  // ---- Account / reference data (read-only) -------------------------------

  getMe<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'users/me');
  }

  getCategories<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'categories');
  }

  getCategoryAttributes<T = unknown>(categoryId: string): Promise<T> {
    return this.call<T>('GET', `categories/${categoryId}/attributes`);
  }

  getCities<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'cities');
  }

  getRegions<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'regions');
  }

  getDistricts<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'districts');
  }

  getBalance<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'users/me/account-balance');
  }

  // ---- Adverts -------------------------------------------------------------

  listAdverts<T = unknown>(params: AdvertListParams = {}): Promise<T> {
    return this.call<T>('GET', 'adverts', {
      query: {
        offset: params.offset,
        limit: params.limit,
        category_id: params.categoryId,
        status: params.status,
      },
    });
  }

  getAdvert<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `adverts/${id}`);
  }

  createAdvert<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.call<T>('POST', 'adverts', { body });
  }

  updateAdvert<T = unknown>(id: string, body: Record<string, unknown>): Promise<T> {
    return this.call<T>('PUT', `adverts/${id}`, { body });
  }

  deleteAdvert<T = unknown>(id: string): Promise<T> {
    return this.call<T>('DELETE', `adverts/${id}`);
  }

  /** Change advert status (activate | deactivate | finish). */
  advertCommand<T = unknown>(id: string, command: AdvertCommand): Promise<T> {
    return this.call<T>('POST', `adverts/${id}/commands`, { body: { command } });
  }

  getAdvertStatistics<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `adverts/${id}/statistics`);
  }

  // ---- Messaging -----------------------------------------------------------

  listMessages<T = unknown>(threadId: string, params: MessageListParams = {}): Promise<T> {
    return this.call<T>('GET', `threads/${threadId}/messages`, {
      query: { offset: params.offset, limit: params.limit },
    });
  }

  sendMessage<T = unknown>(threadId: string, text: string): Promise<T> {
    return this.call<T>('POST', `threads/${threadId}/messages`, { body: { text } });
  }
}
