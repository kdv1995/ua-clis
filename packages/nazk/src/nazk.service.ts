import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/**
 * Thin client over the NAZK Unified State Register of Asset Declarations open
 * API. These endpoints live under /v2/, return JSON, and require no
 * authentication — every method is a read-only GET.
 */
@Injectable()
export class NazkService {
  constructor(private readonly http: HttpClient) {}

  /** Search declarations by query/declarant/type/year, paginated. */
  search<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('/v2/documents/list', props as Query);
  }

  /** Fetch a single declaration document by its id. */
  declaration<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`/v2/documents/${encodeURIComponent(id)}`);
  }

  /** List the country reference used across declarations. */
  countries<T = unknown>(): Promise<T> {
    return this.http.get<T>('/v2/countries/list');
  }

  /**
   * Generic escape hatch: GET any open endpoint by its path, forwarding
   * optional props as query parameters. Covers endpoints not exposed as a
   * typed command.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
