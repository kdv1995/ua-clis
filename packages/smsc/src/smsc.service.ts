import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { SMSC_LOGIN_ENV, SMSC_PASSWORD_ENV } from './constants';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

/**
 * Thin client over the SMSC.ua HTTP API.
 *
 * Auth is carried on every request as query params: login + psw, read lazily
 * (so --help works without credentials). fmt=3 forces JSON responses. All three
 * are merged into the query by `creds`, so endpoint methods never deal with
 * credentials directly. Non-2xx responses become ApiError via HttpClient.
 */
@Injectable()
export class SmscService {
  constructor(private readonly http: HttpClient) {}

  /** Build the credential query (login, psw, fmt=3), merging caller params on top. */
  private creds(extra: Query = {}): Query {
    return {
      login: requireEnv(SMSC_LOGIN_ENV),
      psw: requireEnv(SMSC_PASSWORD_ENV),
      fmt: 3,
      ...extra,
    };
  }

  /** GET /sys/send.php — send a message (chargeable). */
  async send<T = unknown>(params: { phones: string; message: string }): Promise<T> {
    return this.http.get<T>(
      '/sys/send.php',
      this.creds({ phones: params.phones, mes: params.message }),
    );
  }

  /** GET /sys/status.php — delivery status for a sent message. */
  async status<T = unknown>(params: { id: string; phone: string }): Promise<T> {
    return this.http.get<T>(
      '/sys/status.php',
      this.creds({ id: params.id, phone: params.phone }),
    );
  }

  /** GET /sys/balance.php — account balance. */
  async balance<T = unknown>(): Promise<T> {
    return this.http.get<T>('/sys/balance.php', this.creds());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any SMSC path.
   * For GET/DELETE the JSON props become query params; for POST/PUT they are
   * sent as the JSON body. Credentials (login, psw, fmt) are always injected
   * into the query.
   */
  async call<T = unknown>(
    method: HttpMethod,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<T> {
    const isBodyMethod = method === 'POST' || method === 'PUT';
    return this.http.request<T>({
      method,
      path,
      query: isBodyMethod ? this.creds() : this.creds(props as Query),
      body: isBodyMethod ? props : undefined,
    });
  }
}
