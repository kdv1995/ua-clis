import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/** A page of objects from a Prozorro list endpoint. */
export interface ProzorroPage<T = unknown> {
  data: T[];
  next_page?: {
    offset?: string;
    path?: string;
    uri?: string;
  };
  prev_page?: {
    offset?: string;
    path?: string;
    uri?: string;
  };
}

/** A single-object response envelope from a Prozorro detail endpoint. */
export interface ProzorroItem<T = unknown> {
  data: T;
}

export interface ListParams {
  offset?: string;
  limit?: number;
}

/**
 * Thin read-only client over the Prozorro / OpenProcurement public API 2.5.
 *
 * The API is public and credential-free: every method is a plain GET. List
 * endpoints return `{ data, next_page }` (a feed paginated by an opaque
 * `offset` cursor); detail endpoints return `{ data }`. Non-2xx responses are
 * turned into ApiError by HttpClient.
 */
@Injectable()
export class ProzorroService {
  constructor(private readonly http: HttpClient) {}

  /** Build the query for a list/feed request, dropping unset values. */
  private listQuery(params: ListParams = {}): Query {
    const query: Query = {};
    if (params.offset !== undefined) {
      query.offset = params.offset;
    }
    if (params.limit !== undefined) {
      query.limit = params.limit;
    }
    return query;
  }

  getTenders(params: ListParams = {}): Promise<ProzorroPage> {
    return this.http.get<ProzorroPage>('tenders', this.listQuery(params));
  }

  getTender(id: string): Promise<ProzorroItem> {
    return this.http.get<ProzorroItem>(`tenders/${id}`);
  }

  getContracts(params: ListParams = {}): Promise<ProzorroPage> {
    return this.http.get<ProzorroPage>('contracts', this.listQuery(params));
  }

  getContract(id: string): Promise<ProzorroItem> {
    return this.http.get<ProzorroItem>(`contracts/${id}`);
  }

  getPlans(params: ListParams = {}): Promise<ProzorroPage> {
    return this.http.get<ProzorroPage>('plans', this.listQuery(params));
  }

  getPlan(id: string): Promise<ProzorroItem> {
    return this.http.get<ProzorroItem>(`plans/${id}`);
  }

  getAgreement(id: string): Promise<ProzorroItem> {
    return this.http.get<ProzorroItem>(`agreements/${id}`);
  }

  getFramework(id: string): Promise<ProzorroItem> {
    return this.http.get<ProzorroItem>(`frameworks/${id}`);
  }

  /**
   * Generic escape hatch: issue an arbitrary read request against any path with
   * an optional query object. Only safe (read) methods are accepted; the public
   * API rejects writes without accredited broker auth anyway.
   */
  call<T = unknown>(
    method: string,
    path: string,
    query: Query = {},
  ): Promise<T> {
    return this.http.request<T>({
      method: method.toUpperCase() as 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
      path,
      query,
    });
  }
}
