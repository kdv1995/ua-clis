import { Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import { ConfigError, HttpClient, requireEnv } from '@ua-cli/core';
import type { Query } from '@ua-cli/core';
import { DELIVERY_PUBLIC_KEY_ENV, DELIVERY_SECRET_KEY_ENV } from './constants';

/** Prefix shared by every Delivery-Auto public API v4 endpoint. */
const API_PREFIX = '/api/v4/Public';

/** HTTP methods accepted by the generic `call` escape hatch. */
const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const;
type HttpMethod = (typeof ALLOWED_METHODS)[number];

/**
 * Thin client over the Delivery (delivery-auto.com) API v4.
 *
 * Reference data (cities, warehouses), cost calculation, and tracking are
 * PUBLIC and need no credentials. Only write/account methods (receipt creation)
 * are signed: the request payload is stably serialized, an HMAC-SHA256 hex
 * signature is computed over it with the secret key, and the public key plus
 * signature are attached to the body. Credentials are read lazily so `--help`
 * and the public endpoints work without configuration.
 */
@Injectable()
export class DeliveryService {
  constructor(private readonly http: HttpClient) {}

  private secretKey(): string {
    return requireEnv(DELIVERY_SECRET_KEY_ENV);
  }

  private publicKey(): string {
    return requireEnv(DELIVERY_PUBLIC_KEY_ENV);
  }

  /**
   * HMAC-SHA256(secretKey, payload) as a lowercase hex string.
   *
   * `payload` is the already-serialized request body, so the signature is a
   * pure deterministic transform of a known string (no hidden ordering logic).
   */
  sign(payload: string): string {
    return createHmac('sha256', this.secretKey()).update(payload).digest('hex');
  }

  /** Reference: list/search cities. Public — no credentials required. */
  cities(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get(`${API_PREFIX}/cities`, props as Query);
  }

  /** Reference: list/search warehouses. Public — no credentials required. */
  warehouses(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.get(`${API_PREFIX}/warehouses`, props as Query);
  }

  /** Calculate delivery cost (PostReceiptCalculate). Public — no credentials. */
  calculate(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post(`${API_PREFIX}/PostReceiptCalculate`, props);
  }

  /** Track a shipment by its number. Public — no credentials required. */
  tracking(number: string): Promise<unknown> {
    return this.http.get(`${API_PREFIX}/tracking`, { number } as Query);
  }

  /**
   * Create a receipt / TTN (PostCreateReceipts). Signed write: the public key
   * and an HMAC-SHA256 signature over the serialized payload are attached.
   */
  async createReceipt(props: Record<string, unknown>): Promise<unknown> {
    const publicKey = this.publicKey();
    const payload = JSON.stringify(props);
    const signature = this.sign(payload);
    return this.http.post(`${API_PREFIX}/PostCreateReceipts`, {
      ...props,
      publicKey,
      signature,
    });
  }

  /**
   * Generic escape hatch: send any method/path with raw JSON properties. The
   * HTTP method is validated; reference/tracking-style calls work without keys
   * (no signing is applied here). Covers endpoints not exposed as a typed method.
   */
  async call(method: string, path: string, props: Record<string, unknown> = {}): Promise<unknown> {
    const upper = method.toUpperCase();
    if (!ALLOWED_METHODS.includes(upper as HttpMethod)) {
      throw new ConfigError(
        `Unsupported HTTP method "${method}". Use one of: ${ALLOWED_METHODS.join(', ')}.`,
      );
    }
    const verb = upper as HttpMethod;
    if (verb === 'GET' || verb === 'DELETE') {
      return this.http.request({ method: verb, path, query: props as Query });
    }
    return this.http.request({ method: verb, path, body: props });
  }
}
