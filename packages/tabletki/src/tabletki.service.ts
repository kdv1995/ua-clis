import { Injectable } from '@nestjs/common';
import { ConfigError, HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { TABLETKI_LOGIN_ENV, TABLETKI_PASSWORD_ENV } from './constants';

/** HTTP methods accepted by the generic `call` escape hatch. */
const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
type HttpMethod = (typeof ALLOWED_METHODS)[number];

/** Methods whose properties are sent as a query string rather than a JSON body. */
const QUERY_METHODS = new Set<HttpMethod>(['GET', 'DELETE']);

/**
 * Thin client over the Tabletki.ua ReserveAPI — the order-fulfillment surface
 * for a pharmacy connected to the Tabletki.ua marketplace (not a public
 * drug-price API).
 *
 * Auth is HTTP Basic with per-pharmacy credentials (login as username,
 * password as password). Both are read lazily inside `authHeaders()` (never in
 * the constructor) so `--help` and offline discovery work without credentials
 * configured; calling an authenticated method without them rejects with a
 * ConfigError.
 */
@Injectable()
export class TabletkiService {
  constructor(private readonly http: HttpClient) {}

  /** Build the HTTP Basic Authorization header from the per-pharmacy login/password. */
  private async authHeaders(): Promise<Record<string, string>> {
    const login = requireEnv(TABLETKI_LOGIN_ENV);
    const password = requireEnv(TABLETKI_PASSWORD_ENV);
    const token = Buffer.from(`${login}:${password}`).toString('base64');
    return { Authorization: `Basic ${token}` };
  }

  /** List new orders via GET /api/Orders. */
  async orders(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get('/api/Orders', props as Query, await this.authHeaders());
  }

  /** List orders for a branch on a date via GET /api/OrdersByDate/{branchID}/{dateStr}. */
  async ordersByDate(branchId: string, dateStr: string): Promise<unknown> {
    const path = `/api/OrdersByDate/${encodeURIComponent(branchId)}/${encodeURIComponent(dateStr)}`;
    return this.http.get(path, undefined, await this.authHeaders());
  }

  /** Update an order's status via POST /api/Orders/newStatus. Write — gated by --confirm at the command layer. */
  async setStatus(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/api/Orders/newStatus', props, await this.authHeaders());
  }

  /** List available delivery services via GET /api/Delivery/services. */
  async deliveryServices(): Promise<unknown> {
    return this.http.get('/api/Delivery/services', undefined, await this.authHeaders());
  }

  /**
   * Generic escape hatch: call any path with any method and raw JSON properties.
   * GET/DELETE send properties as the query string; other methods send them as
   * a JSON body. Covers endpoints not exposed as a typed method.
   */
  async call<T = unknown>(
    method: string,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const upper = method.toUpperCase() as HttpMethod;
    if (!ALLOWED_METHODS.includes(upper)) {
      throw new ConfigError(
        `Unsupported HTTP method "${method}". Use one of: ${ALLOWED_METHODS.join(', ')}.`,
      );
    }
    const headers = await this.authHeaders();
    if (QUERY_METHODS.has(upper)) {
      return this.http.request<T>({ method: upper, path, query: props as Query, headers });
    }
    return this.http.request<T>({ method: upper, path, body: props, headers });
  }
}
