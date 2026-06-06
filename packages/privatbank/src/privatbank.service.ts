import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';
import { DEFAULT_COURSID } from './constants';

interface RatesParams {
  /** Course id: 5 = cash, 11 = cashless. Defaults to 5. */
  coursid?: number;
}

/**
 * Thin client over PrivatBank's public exchange-rate API. These endpoints are
 * read-only, require no authentication, and return JSON. The endpoint paths
 * already carry `?json...`, so HttpClient.buildUrl appends query params with
 * `&`. The merchant and autoclient APIs are separate, key-gated, and out of
 * scope here.
 */
@Injectable()
export class PrivatBankService {
  constructor(private readonly http: HttpClient) {}

  /** Current exchange rates (coursid 5 = cash, 11 = cashless; default 5). */
  rates<T = unknown>({ coursid }: RatesParams = {}): Promise<T> {
    return this.http.get<T>('/p24api/pubinfo?json&exchange', {
      coursid: coursid ?? DEFAULT_COURSID,
    });
  }

  /** Archive exchange rates for a given day (date as DD.MM.YYYY). */
  history<T = unknown>(date: string): Promise<T> {
    return this.http.get<T>('/p24api/exchange_rates?json', { date });
  }

  /**
   * Generic escape hatch: GET any PrivatBank path directly, forwarding optional
   * props as query parameters. Paths already containing `?json` are appended
   * with `&` by buildUrl.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
