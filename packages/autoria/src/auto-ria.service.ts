import { Injectable } from '@nestjs/common';
import { HttpClient, Query, getEnv, requireEnv } from '@ua-cli/core';
import { AUTORIA_API_KEY_ENV, AUTORIA_USER_ID_ENV } from './constants';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the AUTO.RIA (RIA developers) read-only data API.
 *
 * Auth is a query param on every request: api_key is mandatory and read lazily
 * (so --help works without credentials); user_id is optional and only attached
 * when AUTORIA_USER_ID is set. Both are merged into the query by `authQuery`,
 * so individual endpoint methods never deal with credentials. Non-2xx
 * responses are turned into ApiError by HttpClient automatically.
 */
@Injectable()
export class AutoRiaService {
  constructor(private readonly http: HttpClient) {}

  /** Build the credential query, merging caller-supplied params on top. */
  private authQuery(extra: Query = {}): Query {
    const query: Query = { api_key: requireEnv(AUTORIA_API_KEY_ENV) };
    const userId = getEnv(AUTORIA_USER_ID_ENV);
    if (userId !== undefined) {
      query.user_id = userId;
    }
    return { ...query, ...extra };
  }

  /** GET /auto/info — ad info by auto_id (freemium). */
  getInfo<T = unknown>(autoId: string): Promise<T> {
    return this.http.get<T>('/auto/info', this.authQuery({ auto_id: autoId }));
  }

  /** GET /auto/used/autos/{advertisementId} — basic info (needs user_id). */
  getAd<T = unknown>(advertisementId: string): Promise<T> {
    return this.http.get<T>(
      `/auto/used/autos/${encodeURIComponent(advertisementId)}`,
      this.authQuery(),
    );
  }

  /** GET /auto/used/autos/{advertisementId}/options — options (needs user_id). */
  getAdOptions<T = unknown>(advertisementId: string): Promise<T> {
    return this.http.get<T>(
      `/auto/used/autos/${encodeURIComponent(advertisementId)}/options`,
      this.authQuery(),
    );
  }

  /** POST /auto/params/by/vin-code/ — paid VIN/plate lookup. */
  getByVin<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.request<T>({
      method: 'POST',
      path: '/auto/params/by/vin-code/',
      query: this.authQuery(),
      body,
    });
  }

  /** POST /auto/statistic-avarage-price/ — paid average-price statistic. */
  getAveragePrice<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.request<T>({
      method: 'POST',
      path: '/auto/statistic-avarage-price/',
      query: this.authQuery(),
      body,
    });
  }

  /** GET /auto/search — search ads (params per RIA docs). */
  search<T = unknown>(params: Query = {}): Promise<T> {
    return this.http.get<T>('/auto/search', this.authQuery(params));
  }

  /** GET /auto/categories — vehicle category dictionary. */
  getCategories<T = unknown>(): Promise<T> {
    return this.http.get<T>('/auto/categories', this.authQuery());
  }

  /** GET /auto/categories/{categoryId}/marks — marks for a category. */
  getMarks<T = unknown>(categoryId: string): Promise<T> {
    return this.http.get<T>(
      `/auto/categories/${encodeURIComponent(categoryId)}/marks`,
      this.authQuery(),
    );
  }

  /** GET /auto/categories/{categoryId}/marks/{markId}/models — models for a mark. */
  getModels<T = unknown>(categoryId: string, markId: string): Promise<T> {
    return this.http.get<T>(
      `/auto/categories/${encodeURIComponent(categoryId)}/marks/${encodeURIComponent(markId)}/models`,
      this.authQuery(),
    );
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any endpoint.
   * For GET/DELETE the JSON props become query params; for POST/PUT they are
   * sent as the JSON body. Credentials are always injected into the query.
   */
  call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const isBodyMethod = method === 'POST' || method === 'PUT';
    return this.http.request<T>({
      method,
      path,
      query: isBodyMethod ? this.authQuery() : this.authQuery(props as Query),
      body: isBodyMethod ? props : undefined,
    });
  }
}
