import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { PROM_API_TOKEN_ENV } from './constants';

export interface ProductsListParams {
  limit?: number;
  lastId?: number;
  groupId?: number;
}

export interface OrdersListParams {
  limit?: number;
  lastId?: number;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ClientsListParams {
  limit?: number;
  lastId?: number;
}

export interface MessagesListParams {
  limit?: number;
  lastId?: number;
  status?: string;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin REST client over the Prom.ua marketplace seller API v1.
 *
 * Auth is a Bearer token read lazily (per request) from PROM_API_TOKEN, so
 * `--help` and command discovery work with no credentials configured. Non-2xx
 * responses are turned into an ApiError by the shared HttpClient.
 */
@Injectable()
export class PromService {
  constructor(private readonly http: HttpClient) {}

  /** Build the per-request Authorization header from PROM_API_TOKEN (lazy). */
  private authHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${requireEnv(PROM_API_TOKEN_ENV)}` };
  }

  // --- Products -----------------------------------------------------------

  async listProducts(params: ProductsListParams = {}): Promise<unknown> {
    const query: Query = {
      limit: params.limit,
      last_id: params.lastId,
      group_id: params.groupId,
    };
    return this.http.get('products/list', query, this.authHeaders());
  }

  async getProduct(id: string): Promise<unknown> {
    return this.http.get(`products/${id}`, undefined, this.authHeaders());
  }

  async getProductByExternalId(id: string): Promise<unknown> {
    return this.http.get(`products/by_external_id/${id}`, undefined, this.authHeaders());
  }

  async editProducts(products: unknown[]): Promise<unknown> {
    return this.http.post('products/edit', { products }, this.authHeaders());
  }

  // --- Orders -------------------------------------------------------------

  async listOrders(params: OrdersListParams = {}): Promise<unknown> {
    const query: Query = {
      limit: params.limit,
      last_id: params.lastId,
      status: params.status,
      date_from: params.dateFrom,
      date_to: params.dateTo,
    };
    return this.http.get('orders/list', query, this.authHeaders());
  }

  async getOrder(id: string): Promise<unknown> {
    return this.http.get(`orders/${id}`, undefined, this.authHeaders());
  }

  async setOrderStatus(
    ids: number[],
    status: string,
    extra: Record<string, unknown> = {},
  ): Promise<unknown> {
    return this.http.post(
      'orders/set_status',
      { ids, status, ...extra },
      this.authHeaders(),
    );
  }

  // --- Clients ------------------------------------------------------------

  async listClients(params: ClientsListParams = {}): Promise<unknown> {
    const query: Query = {
      limit: params.limit,
      last_id: params.lastId,
    };
    return this.http.get('clients/list', query, this.authHeaders());
  }

  async getClient(id: string): Promise<unknown> {
    return this.http.get(`clients/${id}`, undefined, this.authHeaders());
  }

  // --- Reference data -----------------------------------------------------

  async listPaymentOptions(): Promise<unknown> {
    return this.http.get('payment_options/list', undefined, this.authHeaders());
  }

  async listDeliveryOptions(): Promise<unknown> {
    return this.http.get('delivery_options/list', undefined, this.authHeaders());
  }

  async listMessages(params: MessagesListParams = {}): Promise<unknown> {
    const query: Query = {
      limit: params.limit,
      last_id: params.lastId,
      status: params.status,
    };
    return this.http.get('messages/list', query, this.authHeaders());
  }

  async listGroups(): Promise<unknown> {
    return this.http.get('groups/list', undefined, this.authHeaders());
  }

  // --- Generic escape hatch ----------------------------------------------

  /**
   * Perform an arbitrary authenticated request against any API path. Used by
   * the `call` command to reach endpoints not exposed as a typed method.
   */
  async call(
    method: string,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    const upper = method.toUpperCase() as Method;
    const isBodyMethod = upper === 'POST' || upper === 'PUT' || upper === 'PATCH';
    return this.http.request({
      method: upper,
      path,
      query: isBodyMethod ? undefined : (props as Query),
      body: isBodyMethod ? props : undefined,
      headers: this.authHeaders(),
    });
  }
}
