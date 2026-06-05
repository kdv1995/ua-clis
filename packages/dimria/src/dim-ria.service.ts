import { Injectable } from '@nestjs/common';
import { ConfigError, HttpClient, Query, firstEnv } from '@ua-cli/core';
import { DIMRIA_API_KEY_ENVS } from './constants';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin client over the DIM.RIA / RIA developers REST API.
 *
 * Every endpoint is reached with `api_key` appended to the query string. The
 * key is read lazily (so `--help` works without credentials) from
 * DIMRIA_API_KEY, falling back to AUTORIA_API_KEY. Non-2xx responses are turned
 * into ApiError by the shared HttpClient, so callers never special-case status.
 */
@Injectable()
export class DimRiaService {
  constructor(private readonly http: HttpClient) {}

  private apiKey(): string {
    const key = firstEnv(DIMRIA_API_KEY_ENVS);
    if (!key) {
      throw new ConfigError(
        `Missing required environment variable ${DIMRIA_API_KEY_ENVS.join(' or ')}. ` +
          `Set it (e.g. export ${DIMRIA_API_KEY_ENVS[0]}=...) and re-run.`,
      );
    }
    return key;
  }

  /** GET helper that always carries the api_key query param. */
  private get<T = unknown>(path: string, query: Query = {}): Promise<T> {
    return this.http.get<T>(path, { ...query, api_key: this.apiKey() });
  }

  /** Fetch a single listing by id (GET /dom/info/{id}). */
  async getInfo<T = unknown>(id: string): Promise<T> {
    return this.get<T>(`/dom/info/${encodeURIComponent(id)}`);
  }

  /** Search listings (GET /dom/search) with arbitrary documented query params. */
  async search<T = unknown>(params: Query): Promise<T> {
    return this.get<T>('/dom/search', params);
  }

  /** Average price analytics (GET /dom/average_price, freemium). */
  async averagePrice<T = unknown>(params: Query): Promise<T> {
    return this.get<T>('/dom/average_price', params);
  }

  /** State / region dictionary (GET /dom/states). */
  async getStates<T = unknown>(): Promise<T> {
    return this.get<T>('/dom/states');
  }

  /** City dictionary for a given state (GET /dom/cities/{stateId}). */
  async getCities<T = unknown>(stateId: string): Promise<T> {
    return this.get<T>(`/dom/cities/${encodeURIComponent(stateId)}`);
  }

  /**
   * Generic escape hatch: any METHOD + path with raw props.
   * For GET/DELETE the props become query params; otherwise they are sent as a
   * JSON body. `api_key` is always added to the query.
   */
  async call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const isQueryMethod = method === 'GET' || method === 'DELETE';
    const query: Query = { api_key: this.apiKey() };
    if (isQueryMethod) {
      Object.assign(query, props as Query);
    }
    return this.http.request<T>({
      method,
      path,
      query,
      body: isQueryMethod ? undefined : props,
    });
  }
}
