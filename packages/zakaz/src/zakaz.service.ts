import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/**
 * Thin client over the Zakaz.ua stores API — grocery catalogs of major UA
 * chains (Auchan, METRO, Novus, Varus). All endpoints are read-only GETs that
 * return JSON and require no authentication.
 *
 * The API is semi-public (no formal docs); store ids are url-encoded where
 * interpolated into paths.
 */
@Injectable()
export class ZakazService {
  constructor(private readonly http: HttpClient) {}

  /** List all known stores. */
  stores<T = unknown>(): Promise<T> {
    return this.http.get<T>('/stores/');
  }

  /** Fetch a single store by id. */
  store<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`/stores/${encodeURIComponent(id)}/`);
  }

  /** List the category tree for a store. */
  categories<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`/stores/${encodeURIComponent(id)}/categories/`);
  }

  /**
   * List products for a store, forwarding props (e.g. `category`, `page`) as
   * query parameters.
   */
  products<T = unknown>(id: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(`/stores/${encodeURIComponent(id)}/products/`, props as Query);
  }

  /** Fetch the delivery schedule (slots) plan for a store. */
  slots<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`/stores/${encodeURIComponent(id)}/delivery_schedule/plan/`);
  }

  /**
   * Generic escape hatch: GET any path on the stores API, forwarding optional
   * props as query parameters. Covers endpoints not exposed as a typed method.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
