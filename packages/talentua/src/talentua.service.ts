import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { TALENTUA_API_KEY_ENV } from './constants';

/** HTTP methods the generic Talent.UA client supports. */
export type TalentUaMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin, deliberately generic client over the Talent.UA official API.
 *
 * CAVEAT: Talent.UA's exact base URL, auth scheme, and endpoint paths were not
 * machine-readable during research and are documented only at
 * https://talentuaen.docs.apiary.io. This client therefore avoids encoding any
 * specific endpoint behavior:
 *  - `request()` is a generic GET/POST/PUT/DELETE escape hatch.
 *  - `vacancies()` / `resumes()` are BEST-GUESS convenience wrappers whose
 *    paths must be confirmed against the docs.
 *
 * Auth is sent as `Authorization: Bearer {key}` by default. Because the scheme
 * is unconfirmed, callers may alternatively pass the key as a query/body prop
 * (e.g. `request('GET', '/vacancies', { api_key })`) — both reach the server.
 */
@Injectable()
export class TalentUaService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Build the auth headers, reading TALENTUA_API_KEY lazily so `--help` and
   * offline discovery work without credentials. Async by contract: the auth
   * scheme is unconfirmed and may later need an async token exchange.
   */
  private async authHeaders(): Promise<Record<string, string>> {
    const key = requireEnv(TALENTUA_API_KEY_ENV);
    return { Authorization: `Bearer ${key}` };
  }

  /**
   * Generic request. GET/DELETE route `props` into the query string; all other
   * methods send `props` as a JSON body. Auth headers are always applied.
   */
  async request<T = unknown>(
    method: TalentUaMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const headers = await this.authHeaders();
    if (method === 'GET') {
      return this.http.get<T>(path, props as Query, headers);
    }
    if (method === 'DELETE') {
      return this.http.delete<T>(path, props as Query, headers);
    }
    if (method === 'PUT') {
      return this.http.put<T>(path, props, headers);
    }
    return this.http.post<T>(path, props, headers);
  }

  /** BEST-GUESS endpoint — verify `/vacancies` against the Apiary docs. */
  vacancies<T = unknown>(query: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/vacancies', query);
  }

  /** BEST-GUESS endpoint — verify `/resumes` against the Apiary docs. */
  resumes<T = unknown>(query: Record<string, unknown> = {}): Promise<T> {
    return this.request<T>('GET', '/resumes', query);
  }

  /** Generic escape hatch exposed directly to the `call` command. */
  call<T = unknown>(
    method: TalentUaMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    return this.request<T>(method, path, props);
  }
}
