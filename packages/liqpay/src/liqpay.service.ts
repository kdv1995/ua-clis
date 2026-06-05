import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';
import { HttpClient, requireEnv } from '@ua-cli/core';
import {
  LIQPAY_CHECKOUT_URL,
  LIQPAY_PRIVATE_KEY_ENV,
  LIQPAY_PUBLIC_KEY_ENV,
  LIQPAY_REQUEST_PATH,
  LIQPAY_VERSION,
} from './constants';

/** The base64 `data` blob plus its signature — the LiqPay form pair. */
export interface SignedRequest {
  data: string;
  signature: string;
}

/** A signed checkout request augmented with the redirect URL for the browser. */
export interface CheckoutRequest extends SignedRequest {
  url: string;
}

/**
 * Thin client over the LiqPay "signed form" API.
 *
 * Every server-server call serializes a params object to base64 `data`, signs
 * it as base64( sha1( privateKey + data + privateKey ) ), and POSTs the pair to
 * /api/request as application/x-www-form-urlencoded. Credentials are read
 * lazily so `--help` works without configuration.
 */
@Injectable()
export class LiqPayService {
  constructor(private readonly http: HttpClient) {}

  private publicKey(): string {
    return requireEnv(LIQPAY_PUBLIC_KEY_ENV);
  }

  private privateKey(): string {
    return requireEnv(LIQPAY_PRIVATE_KEY_ENV);
  }

  /**
   * Serialize + sign a params object. Injects `public_key` and `version` so
   * callers never have to. Returns the base64 `data` and its signature.
   */
  sign(params: Record<string, unknown>): SignedRequest {
    const fullParams = {
      ...params,
      public_key: this.publicKey(),
      version: LIQPAY_VERSION,
    };
    const json = JSON.stringify(fullParams);
    const data = Buffer.from(json).toString('base64');
    const privateKey = this.privateKey();
    const signature = createHash('sha1')
      .update(privateKey + data + privateKey)
      .digest('base64');
    return { data, signature };
  }

  /**
   * Generic server-server call: build the signed envelope for `action` plus
   * `params`, POST it to /api/request, return the parsed JSON response.
   */
  async request<T = unknown>(
    action: string,
    params: Record<string, unknown> = {},
  ): Promise<T> {
    const { data, signature } = this.sign({ action, ...params });
    const rawBody =
      `data=${encodeURIComponent(data)}` +
      `&signature=${encodeURIComponent(signature)}`;
    return this.http.request<T>({
      method: 'POST',
      path: LIQPAY_REQUEST_PATH,
      rawBody,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  }

  /** Payment status lookup for a merchant order id. */
  status<T = unknown>(orderId: string): Promise<T> {
    return this.request<T>('status', { order_id: orderId });
  }

  /** Refund (full or partial) of a previously captured order. Moves money. */
  refund<T = unknown>(orderId: string, amount: number): Promise<T> {
    return this.request<T>('refund', { order_id: orderId, amount });
  }

  /**
   * Build the hosted-checkout pair for `params` (no network). The caller
   * redirects the customer to the returned `url`.
   */
  checkoutUrl(params: Record<string, unknown>): CheckoutRequest {
    const { data, signature } = this.sign({ action: 'checkout', ...params });
    const url =
      `${LIQPAY_CHECKOUT_URL}?data=${encodeURIComponent(data)}` +
      `&signature=${encodeURIComponent(signature)}`;
    return { data, signature, url };
  }
}
