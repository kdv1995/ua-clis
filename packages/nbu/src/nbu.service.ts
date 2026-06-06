import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';
import { EXCHANGE_PATH, EXCHANGE_NEW_PATH } from './constants';

interface RatesParams {
  /** ISO currency code, e.g. "usd". Omit for all currencies. */
  code?: string;
  /** Date as YYYYMMDD for a historical rate. Omit for the current rate. */
  date?: string;
}

/**
 * Thin client over the NBU open statistics API. These endpoints publish the
 * official UAH exchange rates, are read-only, and require no authentication.
 *
 * The endpoint paths already carry "?json"; HttpClient.buildUrl appends any
 * extra query params with "&" when the path contains "?", so valcode/date are
 * attached correctly.
 */
@Injectable()
export class NbuService {
  constructor(private readonly http: HttpClient) {}

  /** Official UAH rates: all current, one currency (code), or historical (date). */
  rates<T = unknown>({ code, date }: RatesParams = {}): Promise<T> {
    return this.http.get<T>(EXCHANGE_PATH, { valcode: code, date });
  }

  /** Same official rates in the alternative "exchangenew" response format. */
  exchangeNew<T = unknown>({ date }: { date?: string } = {}): Promise<T> {
    return this.http.get<T>(EXCHANGE_NEW_PATH, { date });
  }

  /** Generic escape hatch: GET any NBU statistics path, forwarding props as query. */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
