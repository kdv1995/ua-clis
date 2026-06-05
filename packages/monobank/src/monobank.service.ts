import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { MONOBANK_TOKEN_ENV } from './constants';

/** Body for POST /api/merchant/invoice/create. */
export interface InvoiceCreateParams {
  amount: number;
  ccy?: number;
  merchantPaymInfo?: Record<string, unknown>;
  redirectUrl?: string;
  webHookUrl?: string;
  validity?: number;
  [key: string]: unknown;
}

/** Response of POST /api/merchant/invoice/create. */
export interface InvoiceCreateResult {
  invoiceId: string;
  pageUrl: string;
}

/**
 * Thin client over the monobank Merchant (acquiring) API. Every request carries
 * the `X-Token` auth header, read lazily from the environment so `--help` works
 * without credentials. Non-2xx responses are turned into ApiError by HttpClient.
 */
@Injectable()
export class MonobankService {
  constructor(private readonly http: HttpClient) {}

  /** Per-request auth headers. Reads the token lazily (never at construction). */
  private authHeaders(): Record<string, string> {
    return { 'X-Token': requireEnv(MONOBANK_TOKEN_ENV) };
  }

  async createInvoice(params: InvoiceCreateParams): Promise<InvoiceCreateResult> {
    const body: InvoiceCreateParams = { ccy: 980, ...params };
    return this.http.post<InvoiceCreateResult>(
      '/api/merchant/invoice/create',
      body,
      this.authHeaders(),
    );
  }

  async invoiceStatus(invoiceId: string): Promise<unknown> {
    return this.http.get('/api/merchant/invoice/status', { invoiceId }, this.authHeaders());
  }

  async cancelInvoice(invoiceId: string, amount?: number): Promise<unknown> {
    const body: Record<string, unknown> = { invoiceId };
    if (amount !== undefined) {
      body.amount = amount;
    }
    return this.http.post('/api/merchant/invoice/cancel', body, this.authHeaders());
  }

  async removeInvoice(invoiceId: string): Promise<unknown> {
    return this.http.post('/api/merchant/invoice/remove', { invoiceId }, this.authHeaders());
  }

  async paymentInfo(invoiceId: string): Promise<unknown> {
    return this.http.get('/api/merchant/invoice/payment-info', { invoiceId }, this.authHeaders());
  }

  async details(): Promise<unknown> {
    return this.http.get('/api/merchant/details', undefined, this.authHeaders());
  }

  async statement(from: number, to?: number): Promise<unknown> {
    const query: Query = { from };
    if (to !== undefined) {
      query.to = to;
    }
    return this.http.get('/api/merchant/statement', query, this.authHeaders());
  }

  async walletPayment(body: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/api/merchant/wallet/payment', body, this.authHeaders());
  }

  async walletList(walletId: string): Promise<unknown> {
    return this.http.get('/api/merchant/wallet', { walletId }, this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any merchant
   * endpoint. GET/DELETE pass props as the query string; other methods send
   * props as the JSON body. The auth header is always applied.
   */
  async call(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    const usesQuery = method === 'GET' || method === 'DELETE';
    return this.http.request({
      method,
      path,
      query: usesQuery ? (props as Query) : undefined,
      body: usesQuery ? undefined : props,
      headers: this.authHeaders(),
    });
  }
}
