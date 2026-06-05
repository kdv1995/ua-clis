import { Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import { ApiError, ConfigError, HttpClient, requireEnv, getEnv } from '@ua-cli/core';
import {
  WAYFORPAY_MERCHANT_ACCOUNT_ENV,
  WAYFORPAY_SECRET_KEY_ENV,
  WAYFORPAY_DOMAIN_ENV,
} from './constants';

/** WayForPay JSON API version sent on every request. */
const API_VERSION = 1;

/** reasonCode that WayForPay returns for a fully successful operation. */
const OK_REASON_CODE = 1100;

/** Generic WayForPay API response (shape varies per transactionType). */
export interface WayForPayResponse {
  reasonCode?: number;
  reason?: string;
  [key: string]: unknown;
}

export interface CreateInvoiceParams {
  orderReference: string;
  orderDate: number;
  amount: number;
  currency: string;
  productName: string[];
  productCount: number[];
  productPrice: number[];
  merchantDomainName?: string;
  serviceUrl?: string;
  [key: string]: unknown;
}

/**
 * Thin client over the WayForPay JSON API. Every method builds the request
 * body, computes the HMAC_MD5 merchantSignature over the correctly-ordered
 * fields, POSTs to /api, and turns a non-1100 reasonCode into an ApiError so
 * failures surface uniformly. Credentials are read lazily so --help works
 * without configuration.
 */
@Injectable()
export class WayForPayService {
  constructor(private readonly http: HttpClient) {}

  private merchantAccount(): string {
    return requireEnv(WAYFORPAY_MERCHANT_ACCOUNT_ENV);
  }

  private secretKey(): string {
    return requireEnv(WAYFORPAY_SECRET_KEY_ENV);
  }

  /** HMAC_MD5(secretKey, values.join(';')) as a hex string. */
  private sign(values: Array<string | number>): string {
    const data = values.map((v) => String(v)).join(';');
    return createHmac('md5', this.secretKey()).update(data).digest('hex');
  }

  /** POST a fully-built body to /api and map non-1100 responses to ApiError. */
  private async send(
    transactionType: string,
    body: Record<string, unknown>,
  ): Promise<WayForPayResponse> {
    const res = await this.http.post<WayForPayResponse>('/api', body);
    if (!res || (res.reasonCode !== undefined && res.reasonCode !== OK_REASON_CODE)) {
      const message =
        res && typeof res.reason === 'string'
          ? res.reason
          : `WayForPay ${transactionType} request was not successful`;
      throw new ApiError(message, 422, res, { method: 'POST', url: '/api' });
    }
    return res;
  }

  /** Status of an order. Signature: merchantAccount;orderReference. */
  async checkStatus(orderReference: string): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    const merchantSignature = this.sign([merchantAccount, orderReference]);
    return this.send('CHECK_STATUS', {
      apiVersion: API_VERSION,
      transactionType: 'CHECK_STATUS',
      merchantAccount,
      orderReference,
      merchantSignature,
    });
  }

  /** Transactions in a time range. Signature: merchantAccount;dateBegin;dateEnd. */
  async transactionList(dateBegin: number, dateEnd: number): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    const merchantSignature = this.sign([merchantAccount, dateBegin, dateEnd]);
    return this.send('TRANSACTION_LIST', {
      apiVersion: API_VERSION,
      transactionType: 'TRANSACTION_LIST',
      merchantAccount,
      dateBegin,
      dateEnd,
      merchantSignature,
    });
  }

  /** Refund an order. Signature: merchantAccount;orderReference;amount;currency. */
  async refund(
    orderReference: string,
    amount: number,
    currency: string,
    comment?: string,
  ): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    const merchantSignature = this.sign([merchantAccount, orderReference, amount, currency]);
    return this.send('REFUND', {
      apiVersion: API_VERSION,
      transactionType: 'REFUND',
      merchantAccount,
      orderReference,
      amount,
      currency,
      comment: comment ?? '',
      merchantSignature,
    });
  }

  /**
   * Create an invoice (Purchase). Signature order:
   * merchantAccount;merchantDomainName;orderReference;orderDate;amount;currency;
   * productName[];productCount[];productPrice[] (arrays expanded element-by-element).
   */
  async createInvoice(params: CreateInvoiceParams): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    const merchantDomainName =
      params.merchantDomainName ?? getEnv(WAYFORPAY_DOMAIN_ENV);
    if (!merchantDomainName) {
      throw new ConfigError(
        `merchantDomainName is required: pass it in --props or set ${WAYFORPAY_DOMAIN_ENV}.`,
      );
    }
    const signatureValues: Array<string | number> = [
      merchantAccount,
      merchantDomainName,
      params.orderReference,
      params.orderDate,
      params.amount,
      params.currency,
      ...params.productName,
      ...params.productCount,
      ...params.productPrice,
    ];
    const merchantSignature = this.sign(signatureValues);
    return this.send('CREATE_INVOICE', {
      apiVersion: API_VERSION,
      transactionType: 'CREATE_INVOICE',
      ...params,
      merchantAccount,
      merchantDomainName,
      merchantSignature,
    });
  }

  /** Remove a created invoice. Signature: merchantAccount;orderReference. */
  async removeInvoice(orderReference: string): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    const merchantSignature = this.sign([merchantAccount, orderReference]);
    return this.send('REMOVE_INVOICE', {
      apiVersion: API_VERSION,
      transactionType: 'REMOVE_INVOICE',
      merchantAccount,
      orderReference,
      merchantSignature,
    });
  }

  /**
   * Generic escape hatch for any transactionType. If `signatureFields` is
   * provided, those values are signed (in order); otherwise the caller must
   * supply a precomputed `merchantSignature` inside `params`.
   */
  async request(
    transactionType: string,
    params: Record<string, unknown>,
    signatureFields?: Array<string | number>,
  ): Promise<WayForPayResponse> {
    const merchantAccount = this.merchantAccount();
    let merchantSignature: unknown = params.merchantSignature;
    if (signatureFields) {
      merchantSignature = this.sign(signatureFields);
    } else if (merchantSignature === undefined) {
      throw new ConfigError(
        'merchantSignature is required in --props when no signature fields are provided.',
      );
    }
    return this.send(transactionType, {
      apiVersion: API_VERSION,
      transactionType,
      merchantAccount,
      ...params,
      merchantSignature,
    });
  }
}
