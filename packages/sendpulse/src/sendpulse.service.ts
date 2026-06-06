import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, getEnv, requireEnv, type Query } from '@ua-cli/core';
import {
  SENDPULSE_CLIENT_ID_ENV,
  SENDPULSE_CLIENT_SECRET_ENV,
} from './constants';

/** OAuth2 token response from the client_credentials grant. */
export interface TokenResponse {
  access_token?: string;
  token_type?: string;
  expires_in?: number;
}

/** Parameters for sending a transactional SMS (chargeable). */
export interface SendSmsParams {
  phones: string[];
  body: string;
  sender?: string;
}

/**
 * Thin client over the SendPulse API.
 *
 * Auth is OAuth2 client_credentials: SENDPULSE_CLIENT_ID + SENDPULSE_CLIENT_SECRET
 * are exchanged at POST /oauth/access_token for a Bearer token (lives ~1h),
 * which is cached on the instance for the process lifetime. Every authenticated
 * request carries `Authorization: Bearer {token}`. Credentials are read lazily
 * inside `token()` (never in the constructor) so `--help` works without any env
 * configured.
 */
@Injectable()
export class SendpulseService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /**
   * Resolve a Bearer token: return the cached token, otherwise mint a fresh one
   * via the client_credentials grant and cache it.
   */
  async token(): Promise<string> {
    if (this.cachedToken) {
      return this.cachedToken;
    }
    const clientId = requireEnv(SENDPULSE_CLIENT_ID_ENV);
    const clientSecret = requireEnv(SENDPULSE_CLIENT_SECRET_ENV);
    const res = await this.http.request<TokenResponse>({
      method: 'POST',
      path: 'oauth/access_token',
      body: {
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      },
    });
    if (!res || !res.access_token) {
      throw new ApiError('SendPulse token endpoint did not return an access_token', 401, res, {
        method: 'POST',
        url: 'oauth/access_token',
      });
    }
    this.cachedToken = res.access_token;
    return res.access_token;
  }

  /**
   * Generic authenticated request: resolves a Bearer token, attaches the
   * Authorization header, and delegates to the shared HttpClient (which throws
   * ApiError on any non-2xx response). Used by the `call` escape hatch and every
   * typed method below.
   */
  async call<T = unknown>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const token = await this.token();
    const headers = { Authorization: `Bearer ${token}` };
    if (method === 'GET' || method === 'DELETE') {
      return this.http.request<T>({ method, path, query: props as Query, headers });
    }
    return this.http.request<T>({ method, path, body: props, headers });
  }

  /** GET /balance — account balance. */
  balance<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'balance');
  }

  /** GET /addressbooks — mailing address books. */
  addressBooks<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'addressbooks');
  }

  /** POST /sms/send — send a transactional SMS (chargeable write). */
  sendSms<T = unknown>(params: SendSmsParams): Promise<T> {
    const body: Record<string, unknown> = {
      phones: params.phones,
      body: params.body,
    };
    if (params.sender !== undefined) {
      body.sender = params.sender;
    }
    return this.call<T>('POST', 'sms/send', body);
  }
}
