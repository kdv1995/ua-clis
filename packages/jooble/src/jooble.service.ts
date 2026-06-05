import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv } from '@ua-cli/core';
import { JOOBLE_API_KEY_ENV } from './constants';

/** A single job listing returned by the Jooble search endpoint. */
export interface JoobleJob {
  title?: string;
  location?: string;
  snippet?: string;
  salary?: string;
  source?: string;
  type?: string;
  link?: string;
  company?: string;
  updated?: string;
  id?: number;
  [key: string]: unknown;
}

/** Jooble search response envelope. */
export interface JoobleSearchResponse {
  totalCount: number;
  jobs: JoobleJob[];
}

export interface SearchParams {
  keywords: string;
  location?: string;
  page?: number;
}

/**
 * Thin client over the Jooble job-search API. Authentication is by API key
 * embedded in the request path: every call is `POST /api/{key}` with a JSON
 * body. The key is read lazily so `--help` works without credentials, and
 * non-2xx responses are turned into an ApiError by the shared HttpClient.
 */
@Injectable()
export class JoobleService {
  constructor(private readonly http: HttpClient) {}

  private path(): string {
    return `api/${requireEnv(JOOBLE_API_KEY_ENV)}`;
  }

  /** Keyword/location job search. */
  async search(params: SearchParams): Promise<JoobleSearchResponse> {
    const body: Record<string, unknown> = { keywords: params.keywords };
    if (params.location !== undefined) {
      body.location = params.location;
    }
    if (params.page !== undefined) {
      body.page = String(params.page);
    }
    return this.http.post<JoobleSearchResponse>(this.path(), body);
  }

  /** Generic escape hatch: POST an arbitrary JSON body to /api/{key}. */
  async request<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.http.post<T>(this.path(), body);
  }
}
