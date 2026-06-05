import { Injectable } from '@nestjs/common';
import { HttpClient, getEnv, type Query } from '@ua-cli/core';
import { ROBOTA_TOKEN_ENV } from './constants';

/** HTTP methods the generic `call` accepts. */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the Robota.ua public READ API.
 *
 * The host is Cloudflare-protected, so the realistic browser User-Agent and
 * Accept header live on the HttpClient (see app.module). Public reads need no
 * credentials; when ROBOTA_TOKEN is set every authenticated GET additionally
 * sends `Authorization: Bearer {token}` via `authHeaders()`.
 *
 * Every typed method funnels through `call`, which routes `props` to the query
 * string for GET/DELETE and to the JSON body otherwise — the same shape as the
 * Nova Poshta reference client.
 */
@Injectable()
export class RobotaService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Build the optional auth header. Uses getEnv (never requireEnv) so keyless
   * public reads keep working; returns {} when no token is configured.
   */
  private async authHeaders(): Promise<Record<string, string>> {
    const token = getEnv(ROBOTA_TOKEN_ENV);
    return token ? { Authorization: 'Bearer ' + token } : {};
  }

  /**
   * Generic request escape hatch. Routes `props` to the query string for
   * GET/DELETE and to the JSON body for everything else, attaching the optional
   * bearer header.
   */
  async call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const headers = await this.authHeaders();
    const useQuery = method === 'GET' || method === 'DELETE';
    return this.http.request<T>({
      method,
      path,
      headers,
      query: useQuery ? (props as Query) : undefined,
      body: useQuery ? undefined : props,
    });
  }

  /** GET /companies — list companies. */
  async companies<T = unknown>(): Promise<T> {
    return this.http.get<T>('companies', undefined, await this.authHeaders());
  }

  /** GET /companies/filter — filter companies by query params. */
  async companiesFilter<T = unknown>(query: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('companies/filter', query as Query, await this.authHeaders());
  }

  /** GET /company/{id} — a single company. */
  async company<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`company/${id}`, undefined, await this.authHeaders());
  }

  /** GET /company/{id}/vacancies — vacancies for a company. */
  async companyVacancies<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`company/${id}/vacancies`, undefined, await this.authHeaders());
  }

  /** GET /companies/{notebookId}/published-vacancies — published vacancies. */
  async publishedVacancies<T = unknown>(notebookId: string): Promise<T> {
    return this.http.get<T>(
      `companies/${notebookId}/published-vacancies`,
      undefined,
      await this.authHeaders(),
    );
  }

  /** GET /vacancy/{id} — a single vacancy. */
  async vacancy<T = unknown>(id: string): Promise<T> {
    return this.http.get<T>(`vacancy/${id}`, undefined, await this.authHeaders());
  }

  /** GET /vacancy/search — search vacancies by query params. */
  async vacancySearch<T = unknown>(query: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('vacancy/search', query as Query, await this.authHeaders());
  }

  /** GET /vacancy/count — count vacancies matching query params. */
  async vacancyCount<T = unknown>(query: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('vacancy/count', query as Query, await this.authHeaders());
  }
}
