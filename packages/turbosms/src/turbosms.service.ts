import { Injectable } from '@nestjs/common';
import { HttpClient, Query, requireEnv } from '@ua-cli/core';
import { TURBOSMS_TOKEN_ENV } from './constants';

/** Parameters for a single-text SMS broadcast (POST /message/send). */
export interface SendParams {
  recipients: string[];
  sender: string;
  text: string;
}

/**
 * Thin client over the TurboSMS REST API. Every request carries the
 * `Authorization: Bearer <token>` header, read lazily from the environment so
 * `--help` works without credentials. Non-2xx responses become ApiError in
 * HttpClient. Note: sending messages spends the account balance.
 */
@Injectable()
export class TurboSmsService {
  constructor(private readonly http: HttpClient) {}

  /** Per-request auth header. Reads the token lazily (never at construction). */
  private async authHeaders(): Promise<Record<string, string>> {
    return { Authorization: `Bearer ${requireEnv(TURBOSMS_TOKEN_ENV)}` };
  }

  /**
   * Send the same text to one or more recipients (POST /message/send). The
   * `sms` channel is used; TurboSMS may fall back to Viber per account config.
   * This spends balance.
   */
  async send(params: SendParams): Promise<unknown> {
    const body = {
      recipients: params.recipients,
      sms: { sender: params.sender, text: params.text },
    };
    return this.http.post('/message/send', body, await this.authHeaders());
  }

  /** Look up delivery status for previously sent messages (POST /message/status). */
  async status(ids: string[]): Promise<unknown> {
    return this.http.post('/message/status', { message_ids: ids }, await this.authHeaders());
  }

  /** Read the current account balance (GET /user/balance). */
  async balance(): Promise<unknown> {
    return this.http.get('/user/balance', undefined, await this.authHeaders());
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any TurboSMS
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
      headers: await this.authHeaders(),
    });
  }
}
