import { Injectable } from '@nestjs/common';
import { HttpClient, type Query } from '@ua-cli/core';

/**
 * Thin client over WhiteBIT public market-data endpoints (v4). These live under
 * /api/v4/public/, return live market JSON, and require no authentication. The
 * private trading API (API key + HMAC-SHA512 signing) is out of scope here.
 */
@Injectable()
export class WhiteBitService {
  constructor(private readonly http: HttpClient) {}

  /** All tradable markets and their trading rules. */
  markets<T = unknown>(): Promise<T> {
    return this.http.get<T>('/api/v4/public/markets');
  }

  /** Tickers for all markets, returned as an object keyed by market name. */
  ticker<T = unknown>(): Promise<T> {
    return this.http.get<T>('/api/v4/public/ticker');
  }

  /** All assets (currencies) supported on the exchange. */
  assets<T = unknown>(): Promise<T> {
    return this.http.get<T>('/api/v4/public/assets');
  }

  /** Order book for a market, forwarding optional props (limit, level) as query. */
  orderbook<T = unknown>(market: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(
      `/api/v4/public/orderbook/${encodeURIComponent(market)}`,
      props as Query,
    );
  }

  /** Recent trades for a market, forwarding optional props (type) as query. */
  trades<T = unknown>(market: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(
      `/api/v4/public/trades/${encodeURIComponent(market)}`,
      props as Query,
    );
  }

  /**
   * Generic escape hatch: GET any public endpoint by its path, forwarding
   * optional props as query parameters. Covers endpoints not exposed as a
   * typed command.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(path, props as Query);
  }
}
