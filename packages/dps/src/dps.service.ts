import { Injectable } from '@nestjs/common';
import { HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { DPS_TOKEN_ENV } from './constants';

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Open-register API paths under the Electronic Cabinet public namespace. */
const REGISTERS_BASE = '/ws/api/public/registers';
export const DPS_PATHS = {
  vat: `${REGISTERS_BASE}/pdv_act/list`,
  nonProfit: `${REGISTERS_BASE}/non-profit`,
  excise: `${REGISTERS_BASE}/excise`,
  ev: `${REGISTERS_BASE}/ev`,
  singleTaxExport: `${REGISTERS_BASE}/export/reestr_edpod`,
} as const;

/**
 * Thin client over the DPS (State Tax Service) Electronic Cabinet open
 * registers. The register lookups are POST endpoints that authenticate by
 * carrying the cabinet token inside the JSON body ({ token, ...props }); the
 * token is read lazily (per request) from DPS_TOKEN so `--help` and command
 * discovery work without credentials. The single-tax export is an open GET
 * endpoint and carries no token. Non-2xx responses are turned into an ApiError
 * by the shared HttpClient.
 */
@Injectable()
export class DpsService {
  constructor(private readonly http: HttpClient) {}

  /** Read the Electronic Cabinet open-part token from DPS_TOKEN (lazy). */
  private token(): string {
    return requireEnv(DPS_TOKEN_ENV);
  }

  /** VAT-payer registry (ПДВ) — POST /pdv_act/list. */
  async vat(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.post(DPS_PATHS.vat, { token: this.token(), ...props });
  }

  /** Non-profit organisations registry — POST /non-profit. */
  async nonProfit(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.post(DPS_PATHS.nonProfit, { token: this.token(), ...props });
  }

  /** Excise-goods licence registry — POST /excise. */
  async excise(props: Record<string, unknown> = {}): Promise<unknown> {
    return this.http.post(DPS_PATHS.excise, { token: this.token(), ...props });
  }

  /** Single-tax payers export (ЄП) — open GET /export/reestr_edpod. */
  async singleTaxExport(props: Query = {}): Promise<unknown> {
    return this.http.get(DPS_PATHS.singleTaxExport, props);
  }

  /**
   * Generic escape hatch: perform an arbitrary request against any register
   * path. For POST/PUT/PATCH the cabinet token is injected into the JSON body
   * ({ token, ...props }), matching the documented register behaviour; for
   * GET/DELETE the --props object is sent as the query string (no token).
   */
  async call(
    method: string,
    path: string,
    props: Record<string, unknown> = {},
  ): Promise<unknown> {
    const upper = method.toUpperCase() as Method;
    const isBodyMethod = upper === 'POST' || upper === 'PUT' || upper === 'PATCH';
    return this.http.request({
      method: upper,
      path,
      query: isBodyMethod ? undefined : (props as Query),
      body: isBodyMethod ? { token: this.token(), ...props } : undefined,
    });
  }
}
