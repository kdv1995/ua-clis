import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { UNITALK_API_KEY_ENV } from './constants';

/** HTTP methods the generic UniTalk client supports. */
export type UnitalkMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin client over the UniTalk IP-telephony API.
 *
 * Every request carries the `Authorization: Bearer <key>` header, read lazily
 * from the environment so `--help` and offline discovery work without
 * credentials. Typed convenience methods cover outbound calls, TTS and call
 * analytics; `call` is the generic escape hatch for any other endpoint.
 * Non-2xx responses are turned into ApiError by HttpClient.
 */
@Injectable()
export class UnitalkService {
  constructor(private readonly http: HttpClient) {}

  /**
   * Build the auth headers, reading UNITALK_API_KEY lazily (never at
   * construction). Async by contract so callers always await the auth step.
   */
  private async authHeaders(): Promise<Record<string, string>> {
    return { Authorization: `Bearer ${requireEnv(UNITALK_API_KEY_ENV)}` };
  }

  /**
   * Places a real outbound call (POST /phones/directCall). This initiates a
   * billable phone call, so the command that calls it is gated behind --confirm.
   * The body (phone numbers, line/scenario ids, ...) is account-specific.
   */
  async callDirect(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/phones/directCall', props, await this.authHeaders());
  }

  /** Create a call-analytics report (POST /calls/analytics/create). */
  async analytics(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/calls/analytics/create', props, await this.authHeaders());
  }

  /** Synthesize speech from text (POST /audio/tts). Body: { text, ssml?, ... }. */
  async tts(props: Record<string, unknown>): Promise<unknown> {
    return this.http.post('/audio/tts', props, await this.authHeaders());
  }

  /**
   * Generic escape hatch: call any UniTalk endpoint directly. GET/DELETE route
   * `props` into the query string; all other methods send `props` as a JSON
   * body. The auth header is always applied. Covers endpoints not exposed as a
   * typed method (e.g. call history).
   */
  async call(
    method: UnitalkMethod,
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
