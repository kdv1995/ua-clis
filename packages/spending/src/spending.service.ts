import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/**
 * Thin client over the Є-data / spending.gov.ua public API. All endpoints are
 * read-only GETs requiring no authentication and return `{ documents: [...] }`.
 * Filtering (edrpou, amountFrom/amountTo, cpv, dateFrom/dateTo, page, ...) is
 * passed straight through as query parameters — no business logic here.
 */
@Injectable()
export class SpendingService {
  constructor(private readonly http: HttpClient) {}

  /** Government procurement contracts of budget disposers. */
  contracts<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('/api/v2/disposers/contracts', props as Query);
  }

  /** Treasury budget transactions (payments). */
  transactions<T = unknown>(props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>('/api/v2/transactions', props as Query);
  }

  /**
   * Generic escape hatch: GET any Є-data endpoint by its path, forwarding
   * optional props as query parameters. Covers endpoints not exposed as a
   * typed command.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
