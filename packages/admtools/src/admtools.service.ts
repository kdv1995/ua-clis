import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, requireEnv, type Query } from '@ua-cli/core';
import { ADMTOOLS_TOKEN_ENV } from './constants';

/** A scalar that can appear in a form-encoded request parameter. */
export type ParamValue = string | number | boolean | undefined | null;

/** Request parameters: scalars or arrays of scalars (PHP-style `key[]=v`). */
export type Params = Record<string, ParamValue | ParamValue[]>;

/**
 * Standard adm.tools response envelope. Every action returns HTTP 200 with this
 * shape; `result` is the real success flag (so a failed action still returns
 * 200 and must be detected here, not by HTTP status).
 */
export interface AdmEnvelope<T = unknown> {
  result?: boolean;
  response?: T;
  /** Array on success (often empty); object like `{ error: [...] }` on failure. */
  messages?: unknown;
}

/** Parameters for adding a DNS record (dns/record_add). */
export interface AddDnsRecordParams {
  domainId: number | string;
  /** A, AAAA, ALIAS, CAA, CNAME, MX, NS, TXT. */
  type: string;
  /** Subdomain name: `www`, `@`, `mail`… (`@` targets the apex domain). */
  record: string;
  /** IP address, hostname, or text value. */
  data: string;
  /** Priority (MX records). */
  priority?: number;
}

/**
 * Thin client over the adm.tools (Hosting Ukraine) API.
 *
 * Auth is a static Bearer token (ADMTOOLS_TOKEN, created under User → API),
 * read lazily inside `call()` so `--help` works with no env configured. Every
 * action is a POST to `{action}/` with an `application/x-www-form-urlencoded`
 * body; optional GET query params are supported too. The token never touches
 * the constructor or disk.
 *
 * Most actions wrap their payload in `{ result, response, messages }` and return
 * HTTP 200 even on logical failure, so `call()` inspects `result` and throws an
 * ApiError (surfacing `messages`) when it is explicitly `false` — fail loud
 * rather than returning a misleading success. A few actions (e.g. domain/prices)
 * return raw, un-enveloped data with no `result` field; those are passed through
 * unchanged rather than mistaken for a failure.
 */
@Injectable()
export class AdmtoolsService {
  constructor(private readonly http: HttpClient) {}

  /** Encode params as application/x-www-form-urlencoded (arrays as `key[]=v`). */
  private static toForm(params: Params): string {
    const usp = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null) {
        continue;
      }
      if (Array.isArray(value)) {
        for (const v of value) {
          if (v !== undefined && v !== null) {
            usp.append(`${key}[]`, String(v));
          }
        }
      } else {
        usp.append(key, String(value));
      }
    }
    return usp.toString();
  }

  /**
   * Flatten the envelope `messages` into a human-readable error string.
   * adm.tools returns an array on success (often empty) but an object like
   * `{ error: ['…'] }` on failure, so handle both shapes (and plain strings).
   */
  private static formatMessages(messages: unknown): string {
    if (messages === undefined || messages === null) {
      return '';
    }
    const flatten = (value: unknown): string[] => {
      if (value === undefined || value === null) return [];
      if (typeof value === 'string') return [value];
      if (Array.isArray(value)) return value.flatMap(flatten);
      if (typeof value === 'object') return Object.values(value).flatMap(flatten);
      return [String(value)];
    };
    return flatten(messages).join('; ');
  }

  /**
   * Perform any authenticated adm.tools action and return the full envelope.
   * `params` becomes the form body; `query` becomes the URL query string.
   * Throws ApiError on transport failure (via HttpClient) or when the envelope
   * reports `result !== true`.
   */
  async call<T = unknown>(
    action: string,
    params: Params = {},
    query: Query = {},
  ): Promise<AdmEnvelope<T>> {
    const token = requireEnv(ADMTOOLS_TOKEN_ENV);
    const path = `${action.trim().replace(/^\/+|\/+$/g, '')}/`;
    const envelope = await this.http.request<AdmEnvelope<T>>({
      method: 'POST',
      path,
      query,
      rawBody: AdmtoolsService.toForm(params),
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    if (envelope && envelope.result === false) {
      const detail = AdmtoolsService.formatMessages(envelope.messages);
      throw new ApiError(
        `adm.tools action "${action}" failed${detail ? `: ${detail}` : ''}`,
        400,
        envelope,
        { method: 'POST', url: path },
      );
    }
    return envelope;
  }

  // ── Billing ─────────────────────────────────────────────────────────────────

  /** billing/balance_get — current account balance. */
  balance<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('billing/balance_get');
  }

  // ── Domains ─────────────────────────────────────────────────────────────────

  /** domain/zones — available domain zones with pricing. */
  zones<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('domain/zones');
  }

  /** domain/check — check whether a domain is available for registration. */
  checkDomain<T = unknown>(domain: string): Promise<AdmEnvelope<T>> {
    return this.call<T>('domain/check', { domain });
  }

  /** get_id — resolve an object's id by its value (type + name). */
  getId<T = unknown>(type: string, name: string): Promise<AdmEnvelope<T>> {
    return this.call<T>('get_id', { type, name });
  }

  /** get_services — list services/hosts of a type (domain, vps, dedicated, mysql, …). */
  services<T = unknown>(type: string): Promise<AdmEnvelope<T>> {
    return this.call<T>('get_services', { type });
  }

  /** get_plans — list available tariff plans for a service type. */
  plans<T = unknown>(type: string): Promise<AdmEnvelope<T>> {
    return this.call<T>('get_plans', { type });
  }

  /** domain/prices — registration/transfer/renewal prices (un-enveloped payload). */
  domainPrices<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('domain/prices');
  }

  /** dns/nameservers_list — name servers for a domain. */
  dnsNameservers<T = unknown>(domainId: number | string): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/nameservers_list', { domain_id: domainId });
  }

  // ── DNS ─────────────────────────────────────────────────────────────────────

  /** dns/list — domains managed on the account's DNS servers. */
  domains<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/list');
  }

  /** dns/records_list — DNS records for a domain. */
  dnsRecords<T = unknown>(domainId: number | string): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/records_list', { domain_id: domainId });
  }

  /** dns/add_foreign_domain — add a domain to the NS servers (returns domain_id). */
  addForeignDomain<T = unknown>(domain: string): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/add_foreign_domain', { domain_name: domain });
  }

  /** dns/record_add — add a DNS record to a domain. */
  addDnsRecord<T = unknown>(params: AddDnsRecordParams): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/record_add', {
      domain_id: params.domainId,
      type: params.type.toUpperCase(),
      record: params.record,
      data: params.data,
      priority: params.priority ?? 0,
    });
  }

  /** dns/record_delete — delete a DNS record by its subdomain id. */
  deleteDnsRecord<T = unknown>(subdomainId: number | string): Promise<AdmEnvelope<T>> {
    return this.call<T>('dns/record_delete', { subdomain_id: subdomainId });
  }

  // ── Hosting / Mail (list reads) ──────────────────────────────────────────────

  /** hosting/account/list — hosting accounts on the account. */
  hostingAccounts<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('hosting/account/list');
  }

  /** mail/list — mail services on the account. */
  mailList<T = unknown>(): Promise<AdmEnvelope<T>> {
    return this.call<T>('mail/list');
  }
}
