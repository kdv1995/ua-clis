import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { SMSCLUB_TOKEN_ENV } from './constants';

/** Arguments for sending an SMS batch via POST /v1/sms/send. */
export interface SendParams {
  /** Destination phone numbers (international format). */
  phones: string[];
  /** Message text. */
  message: string;
  /** Approved sender name (src_addr / originator). */
  from: string;
}

/**
 * Thin client over the SMS Club HTTP API. Every request carries the
 * `Authorization: Bearer <token>` header, read lazily from the environment so
 * `--help` works without credentials. Non-2xx responses become ApiError in
 * HttpClient. All SMS Club endpoints are POST with a JSON body.
 */
@Injectable()
export class SmsClubService {
  constructor(private readonly http: HttpClient) {}

  /** Per-request auth headers. Reads the token lazily (never at construction). */
  private authHeaders(): Record<string, string> {
    return { Authorization: 'Bearer ' + requireEnv(SMSCLUB_TOKEN_ENV) };
  }

  /** Send an SMS batch. `from` must be an approved sender name (src_addr). */
  async send(params: SendParams): Promise<unknown> {
    const body = {
      phone: params.phones,
      message: params.message,
      src_addr: params.from,
    };
    return this.http.post('/v1/sms/send', body, this.authHeaders());
  }

  /** Look up delivery status for one or more message ids. */
  async status(ids: string[]): Promise<unknown> {
    return this.http.post('/v1/sms/status', { id_sms: ids }, this.authHeaders());
  }

  /** Get the account balance. */
  async balance(): Promise<unknown> {
    return this.http.post('/v1/sms/balance', {}, this.authHeaders());
  }

  /** List approved sender names (originators). */
  async originators(): Promise<unknown> {
    return this.http.post('/v1/sms/originator', {}, this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any SMS Club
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
