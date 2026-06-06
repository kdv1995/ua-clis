import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/** Standard CKAN Action API response envelope. */
export interface CkanResponse<T = unknown> {
  success: boolean;
  result: T;
}

/**
 * Thin client over the data.gov.ua CKAN Action API (read-only, no auth). Every
 * method funnels through `action`, which prefixes /api/3/action/ and forwards
 * properties as query parameters. The endpoints are plain GETs returning the
 * standard {success, result} envelope.
 */
@Injectable()
export class OpenDataService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Generic escape hatch: call any CKAN action by name, forwarding optional
   * props as query parameters. Builds the path from the action name.
   */
  action<T = unknown>(
    name: string,
    props: Record<string, unknown> = {},
  ): Promise<CkanResponse<T>> {
    return this.http.get<CkanResponse<T>>(`/api/3/action/${name}`, props as Query);
  }

  /** All dataset (package) names on the portal. */
  packageList(): Promise<CkanResponse<string[]>> {
    return this.action('package_list');
  }

  /** Full metadata for a single dataset by id or name. */
  packageShow(id: string): Promise<CkanResponse> {
    return this.action('package_show', { id });
  }

  /** Metadata for a single resource (file) by id. */
  resourceShow(id: string): Promise<CkanResponse> {
    return this.action('resource_show', { id });
  }

  /** Full-text dataset search. */
  packageSearch(q: string, rows = 20): Promise<CkanResponse> {
    return this.action('package_search', { q, rows });
  }

  /** Query the tabular contents of a datastore-backed resource. */
  datastoreSearch(
    resourceId: string,
    props: Record<string, unknown> = {},
  ): Promise<CkanResponse> {
    return this.action('datastore_search', { resource_id: resourceId, ...props });
  }
}
