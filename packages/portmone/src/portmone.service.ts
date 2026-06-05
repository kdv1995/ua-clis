import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv } from '@ua-cli/core';
import {
  PORTMONE_GATEWAY_PATH,
  PORTMONE_PAYEE_ID_ENV,
  PORTMONE_LOGIN_ENV,
  PORTMONE_PASSWORD_ENV,
} from './constants';

/** Credentials read lazily from the environment at call time. */
interface PortmoneCredentials {
  payeeId: string;
  login: string;
  password: string;
}

/** Shape of a built payment-link form post (no network involved). */
export interface PaymentLink {
  /** Absolute URL the payment form should POST to. */
  url: string;
  /** HTTP method the form should use. */
  method: 'POST';
  /** Field name/value pairs to submit (payeeId merged with caller params). */
  fields: Record<string, unknown>;
}

/**
 * Thin client over the single Portmone gateway endpoint (POST /gateway/ with
 * JSON). The catalog of gateway methods is account-specific, so the surface is
 * kept deliberately generic: `request` is the raw escape hatch, `status` wraps
 * the read-only `result` method, and `paymentLink` builds a redirect payload
 * with no network call.
 *
 * Non-2xx responses are turned into ApiError by HttpClient automatically.
 */
@Injectable()
export class PortmoneService {
  constructor(private readonly http: HttpClient) {}

  private credentials(): PortmoneCredentials {
    return {
      payeeId: requireEnv(PORTMONE_PAYEE_ID_ENV),
      login: requireEnv(PORTMONE_LOGIN_ENV),
      password: requireEnv(PORTMONE_PASSWORD_ENV),
    };
  }

  /**
   * Generic POST to /gateway/ with an arbitrary JSON payload. The caller is
   * responsible for the full payload shape; nothing is injected here.
   */
  request<T = unknown>(payload: Record<string, unknown>): Promise<T> {
    return this.http.post<T>(PORTMONE_GATEWAY_PATH, payload);
  }

  /**
   * Read-only payment status lookup via the gateway `result` method. Merchant
   * credentials are injected lazily from the environment.
   */
  async status<T = unknown>(shopOrderNumber: string): Promise<T> {
    const { payeeId, login, password } = this.credentials();
    return this.request<T>({
      method: 'result',
      payeeId,
      login,
      password,
      shopOrderNumber,
    });
  }

  /**
   * Build a payment-link form post from PAYEE_ID + caller params. No network
   * call is made; the returned object describes the form the browser should
   * submit to the gateway.
   */
  paymentLink(params: Record<string, unknown>): PaymentLink {
    const payeeId = requireEnv(PORTMONE_PAYEE_ID_ENV);
    return {
      url: this.http.buildUrl(PORTMONE_GATEWAY_PATH),
      method: 'POST',
      fields: {
        payee_id: payeeId,
        ...params,
      },
    };
  }
}
