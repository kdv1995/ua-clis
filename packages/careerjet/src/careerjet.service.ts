import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { CAREERJET_API_KEY_ENV, CAREERJET_DEFAULT_LOCALE } from './constants';

/** A single job listing returned by the Careerjet search endpoint. */
export interface CareerjetJob {
  title?: string;
  company?: string;
  locations?: string;
  salary?: string;
  date?: string;
  url?: string;
  description?: string;
  site?: string;
  [key: string]: unknown;
}

/** Standard Careerjet /v4/query response envelope. */
export interface CareerjetSearchResponse {
  type?: string;
  jobs?: CareerjetJob[];
  pages?: number;
  hits?: number;
  [key: string]: unknown;
}

export interface SearchParams {
  keywords?: string;
  location?: string;
  page?: number;
  pagesize?: number;
  sort?: string;
  contractperiod?: string;
  contracttype?: string;
  affid?: string;
  localeCode?: string;
}

/**
 * Thin client over the Careerjet Publisher/Affiliate API.
 *
 * Auth is HTTP Basic with the API key as the username and an empty password.
 * The key is read lazily inside `authHeaders()` (never in the constructor) so
 * `--help` and offline discovery work without credentials configured; calling
 * an authenticated method without the key rejects with a ConfigError.
 */
@Injectable()
export class CareerjetService {
  constructor(private readonly http: HttpClient) {}

  /** Build the HTTP Basic Authorization header from the API key. */
  private async authHeaders(): Promise<Record<string, string>> {
    const apiKey = requireEnv(CAREERJET_API_KEY_ENV);
    const token = Buffer.from(`${apiKey}:`).toString('base64');
    return { Authorization: `Basic ${token}` };
  }

  /** Search jobs via GET /v4/query. Defaults locale_code to uk_UA (Ukraine). */
  async search(params: SearchParams): Promise<CareerjetSearchResponse> {
    return this.http.get<CareerjetSearchResponse>(
      '/v4/query',
      {
        keywords: params.keywords,
        location: params.location,
        page: params.page,
        pagesize: params.pagesize,
        sort: params.sort,
        contractperiod: params.contractperiod,
        contracttype: params.contracttype,
        affid: params.affid,
        locale_code: params.localeCode ?? CAREERJET_DEFAULT_LOCALE,
      },
      await this.authHeaders(),
    );
  }

  /** Generic escape hatch: GET any path with arbitrary query properties. */
  async call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query, await this.authHeaders());
  }
}
