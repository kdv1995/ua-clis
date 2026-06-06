import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, requireEnv } from '@ua-cli/core';
import { SERPSTAT_DEFAULT_SE, SERPSTAT_TOKEN_ENV } from './constants';

/** JSON-RPC 2.0 response envelope returned by the Serpstat /v4 endpoint. */
export interface JsonRpcResponse<T = unknown> {
  id: string;
  result?: T;
  error?: { code: number; message: string; data?: unknown };
}

/**
 * Thin client over the Serpstat SEO API (JSON-RPC 2.0 over POST to `/v4`).
 *
 * Every method funnels through `rpc`, which builds the {id, method, params}
 * body, sends the account token as the `token` query param, and turns a
 * JSON-RPC `error` member into an ApiError so failures surface uniformly.
 */
@Injectable()
export class SerpstatService {
  constructor(private readonly http: HttpClient) {}

  private token(): string {
    return requireEnv(SERPSTAT_TOKEN_ENV);
  }

  async rpc<T = unknown>(method: string, params: Record<string, unknown> = {}): Promise<T> {
    const token = this.token();
    const res = await this.http.request<JsonRpcResponse<T>>({
      method: 'POST',
      path: '/v4',
      query: { token },
      body: { id: '1', method, params },
    });
    if (!res || res.error) {
      const message = res?.error?.message
        ? res.error.message
        : `Serpstat ${method} request was not successful`;
      throw new ApiError(message, 422, res, { method: 'POST', url: `/v4 ${method}` });
    }
    return res.result as T;
  }

  domainKeywords(params: { domain: string; se?: string }): Promise<unknown> {
    return this.rpc('SerpstatDomainProcedure.getDomainKeywords', {
      domain: params.domain,
      se: params.se ?? SERPSTAT_DEFAULT_SE,
    });
  }

  domainsInfo(params: { domains: string[]; se?: string }): Promise<unknown> {
    return this.rpc('SerpstatDomainProcedure.getDomainsInfo', {
      domains: params.domains,
      se: params.se ?? SERPSTAT_DEFAULT_SE,
    });
  }
}
