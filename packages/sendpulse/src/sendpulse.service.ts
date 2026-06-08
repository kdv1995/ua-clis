import { Injectable } from '@nestjs/common';
import { ApiError, HttpClient, requireEnv, type Query } from '@ua-cli/core';
import {
  SENDPULSE_CLIENT_ID_ENV,
  SENDPULSE_CLIENT_SECRET_ENV,
  CHATBOT_CHANNELS,
  type ChatbotChannel,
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

/** Parameters for creating + sending a bulk email campaign (chargeable). */
export interface CreateEmailCampaignParams {
  senderName: string;
  senderEmail: string;
  subject: string;
  /** Raw HTML body; base64-encoded before sending (API expects base64). */
  body?: string;
  templateId?: string;
  listId?: string;
  name?: string;
}

/** Recipient / sender address for a transactional SMTP email. */
export interface SmtpAddress {
  name?: string;
  email: string;
}

/** Parameters for sending a transactional SMTP email (chargeable). */
export interface SmtpSendParams {
  subject: string;
  from: SmtpAddress;
  to: SmtpAddress[];
  /** Raw HTML; base64-encoded before sending (API expects base64). */
  html?: string;
  text?: string;
}

/**
 * Thin client over the whole SendPulse REST API surface (every product).
 *
 * Auth is OAuth2 client_credentials: SENDPULSE_CLIENT_ID + SENDPULSE_CLIENT_SECRET
 * are exchanged at POST /oauth/access_token for a Bearer token (lives ~1h),
 * cached on the instance for the process lifetime. Every authenticated request
 * carries `Authorization: Bearer {token}`. Credentials are read lazily inside
 * `token()` (never in the constructor) so `--help` works with no env configured.
 *
 * One HttpClient (baseUrl https://api.sendpulse.com) serves every product. The
 * marketing API (email/smtp/sms/viber/push) lives at the root; CRM, Courses,
 * Chatbots and Pop-ups live under path prefixes (crm/v1, edu/public/v1,
 * chatbots or {channel}, v2/pop-ups), so those methods include the prefix in
 * the path. The public `call()` is both the escape hatch and the workhorse that
 * every typed method below delegates to.
 */
@Injectable()
export class SendpulseService {
  private cachedToken?: string;

  constructor(private readonly http: HttpClient) {}

  /** base64-encode a UTF-8 string (API expects base64 for HTML bodies / blacklist). */
  private static b64(value: string): string {
    return Buffer.from(value, 'utf8').toString('base64');
  }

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
   * ApiError on any non-2xx response). --props is the query for GET/DELETE and
   * the JSON body otherwise. Used by the `call` escape hatch and every typed
   * method below.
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

  /** Resolve a chatbot channel alias to its API path prefix (e.g. tg -> telegram). */
  private channelPrefix(channel: string): string {
    const prefix = CHATBOT_CHANNELS[channel.toLowerCase() as ChatbotChannel];
    if (!prefix) {
      throw new ApiError(
        `Unknown chatbot channel "${channel}". Use one of: ${Object.keys(CHATBOT_CHANNELS).join(', ')}.`,
        400,
        undefined,
        { method: 'GET', url: channel },
      );
    }
    return prefix;
  }

  // ── Account / Email (bulk-email, root paths) ──────────────────────────────

  /** GET /balance (or /balance/{currency}) — account balance. */
  balance<T = unknown>(currency?: string): Promise<T> {
    return this.call<T>('GET', currency ? `balance/${currency}` : 'balance');
  }

  /** GET /addressbooks — mailing address books. */
  addressBooks<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'addressbooks', query);
  }

  /** POST /addressbooks — create a mailing list. */
  createAddressBook<T = unknown>(bookName: string): Promise<T> {
    return this.call<T>('POST', 'addressbooks', { bookName });
  }

  /** GET /addressbooks/{id}/emails — contacts in a mailing list. */
  addressBookEmails<T = unknown>(id: string, query: Query = {}): Promise<T> {
    return this.call<T>('GET', `addressbooks/${id}/emails`, query);
  }

  /** POST /addressbooks/{id}/emails — add contacts to a mailing list. */
  addAddressBookEmails<T = unknown>(id: string, emails: unknown[]): Promise<T> {
    return this.call<T>('POST', `addressbooks/${id}/emails`, { emails });
  }

  /** GET /senders — verified email senders. */
  emailSenders<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'senders');
  }

  /** GET /templates — email templates. */
  emailTemplates<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'templates', query);
  }

  /** GET /campaigns — email campaigns. */
  emailCampaigns<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'campaigns', query);
  }

  /** GET /campaigns/{id} — a single email campaign. */
  emailCampaign<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `campaigns/${id}`);
  }

  /** POST /campaigns — create + send a bulk email campaign (chargeable). */
  createEmailCampaign<T = unknown>(params: CreateEmailCampaignParams): Promise<T> {
    const body: Record<string, unknown> = {
      sender_name: params.senderName,
      sender_email: params.senderEmail,
      subject: params.subject,
    };
    if (params.body !== undefined) body.body = SendpulseService.b64(params.body);
    if (params.templateId !== undefined) body.template_id = params.templateId;
    if (params.listId !== undefined) body.list_id = params.listId;
    if (params.name !== undefined) body.name = params.name;
    return this.call<T>('POST', 'campaigns', body);
  }

  /** GET /blacklist — blacklisted email addresses. */
  emailBlacklist<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'blacklist');
  }

  /** POST /blacklist — blacklist addresses (emails base64-encoded by the API). */
  addToBlacklist<T = unknown>(emails: string[], comment?: string): Promise<T> {
    const body: Record<string, unknown> = {
      emails: SendpulseService.b64(emails.join(',')),
    };
    if (comment !== undefined) body.comment = comment;
    return this.call<T>('POST', 'blacklist', body);
  }

  // ── SMTP (transactional email) ────────────────────────────────────────────

  /** GET /smtp/emails — sent transactional emails. */
  smtpEmails<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'smtp/emails', query);
  }

  /** POST /smtp/emails — send a transactional email (chargeable). */
  smtpSend<T = unknown>(params: SmtpSendParams): Promise<T> {
    const email: Record<string, unknown> = {
      subject: params.subject,
      from: params.from,
      to: params.to,
    };
    if (params.html !== undefined) email.html = SendpulseService.b64(params.html);
    if (params.text !== undefined) email.text = params.text;
    return this.call<T>('POST', 'smtp/emails', { email });
  }

  /** GET /smtp/bounces/day — bounces over the last 24h. */
  smtpBounces<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'smtp/bounces/day');
  }

  /** GET /smtp/unsubscribe — unsubscribed recipients. */
  smtpUnsubscribes<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'smtp/unsubscribe', query);
  }

  /** GET /smtp/senders — allowed SMTP sender addresses. */
  smtpSenders<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'smtp/senders');
  }

  /** GET /smtp/ips — sender IP addresses. */
  smtpIps<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'smtp/ips');
  }

  // ── SMS ───────────────────────────────────────────────────────────────────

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

  /** GET /sms/campaigns/list — SMS campaigns by date. */
  smsCampaigns<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'sms/campaigns/list', query);
  }

  /** GET /sms/campaigns/info/{id} — a single SMS campaign. */
  smsCampaign<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `sms/campaigns/info/${id}`);
  }

  /** GET /sms/senders — SMS sender IDs. */
  smsSenders<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'sms/senders');
  }

  /** GET /sms/black_list — blacklisted phone numbers. */
  smsBlacklist<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'sms/black_list');
  }

  // ── Viber (marketing campaigns) ───────────────────────────────────────────

  /** GET /viber/task — Viber campaigns. */
  viberCampaigns<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'viber/task');
  }

  /** GET /viber/task/{id} — statistics on a Viber campaign. */
  viberCampaign<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `viber/task/${id}`);
  }

  /** GET /viber/senders — Viber sender names. */
  viberSenders<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'viber/senders');
  }

  // ── Web Push ──────────────────────────────────────────────────────────────

  /** GET /push/websites — websites collecting web-push subscribers. */
  pushWebsites<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'push/websites', query);
  }

  /** GET /push/tasks — sent web-push campaigns. */
  pushCampaigns<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'push/tasks', query);
  }

  /** GET /push/tasks/{id} — statistics on a web-push campaign. */
  pushCampaign<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `push/tasks/${id}`);
  }

  // ── CRM (prefix crm/v1) ───────────────────────────────────────────────────

  /** GET /crm/v1/pipelines — CRM pipelines. */
  crmPipelines<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'crm/v1/pipelines');
  }

  /** GET /crm/v1/users — CRM team members. */
  crmUsers<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'crm/v1/users');
  }

  /** POST /crm/v1/deals/get-list — list deals (POST read with optional filters). */
  crmDeals<T = unknown>(body: Record<string, unknown> = {}): Promise<T> {
    return this.call<T>('POST', 'crm/v1/deals/get-list', body);
  }

  /** GET /crm/v1/deals/{id} — a single deal. */
  crmDeal<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `crm/v1/deals/${id}`);
  }

  /** POST /crm/v1/deals — create a deal. */
  createCrmDeal<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.call<T>('POST', 'crm/v1/deals', body);
  }

  /** POST /crm/v1/contacts/get-list — list contacts (POST read with optional filters). */
  crmContacts<T = unknown>(body: Record<string, unknown> = {}): Promise<T> {
    return this.call<T>('POST', 'crm/v1/contacts/get-list', body);
  }

  /** GET /crm/v1/contacts/{id} — a single contact. */
  crmContact<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `crm/v1/contacts/${id}`);
  }

  /** POST /crm/v1/contacts/create — create a contact. */
  createCrmContact<T = unknown>(body: Record<string, unknown>): Promise<T> {
    return this.call<T>('POST', 'crm/v1/contacts/create', body);
  }

  /** POST /crm/v1/tasks/list — list tasks (POST read with optional filters). */
  crmTasks<T = unknown>(body: Record<string, unknown> = {}): Promise<T> {
    return this.call<T>('POST', 'crm/v1/tasks/list', body);
  }

  /** POST /crm/v1/products/all — list products (POST read with optional filters). */
  crmProducts<T = unknown>(body: Record<string, unknown> = {}): Promise<T> {
    return this.call<T>('POST', 'crm/v1/products/all', body);
  }

  // ── Courses / EDU (prefix edu/public/v1) ──────────────────────────────────

  /** GET /edu/public/v1/schools — schools. */
  eduSchools<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'edu/public/v1/schools');
  }

  /** GET /edu/public/v1/courses — courses. */
  eduCourses<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'edu/public/v1/courses');
  }

  /** GET /edu/public/v1/courses/{courseId}/tariffs — tariffs for a course. */
  eduCourseTariffs<T = unknown>(courseId: string): Promise<T> {
    return this.call<T>('GET', `edu/public/v1/courses/${courseId}/tariffs`);
  }

  /** GET /edu/public/v1/groups/{courseId} — student groups for a course. */
  eduGroups<T = unknown>(courseId: string): Promise<T> {
    return this.call<T>('GET', `edu/public/v1/groups/${courseId}`);
  }

  /** GET /edu/public/v1/tags — student tags. */
  eduTags<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'edu/public/v1/tags');
  }

  /** POST /edu/public/v1/students/by-course/{courseId} — students on a course. */
  eduStudentsByCourse<T = unknown>(
    courseId: string,
    body: Record<string, unknown> = {},
  ): Promise<T> {
    return this.call<T>('POST', `edu/public/v1/students/by-course/${courseId}`, body);
  }

  // ── Chatbots (unified prefix chatbots, per-channel prefix {channel}) ──────

  /** GET /chatbots/account — cross-channel chatbot account info. */
  chatbotAccount<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'chatbots/account');
  }

  /** GET /chatbots/bots — all connected bots across channels. */
  chatbotBots<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'chatbots/bots');
  }

  /** GET /chatbots/dialogs — recent dialogs across channels. */
  chatbotDialogs<T = unknown>(query: Query = {}): Promise<T> {
    return this.call<T>('GET', 'chatbots/dialogs', query);
  }

  /** GET /{channel}/flows — flows for a channel (telegram, whatsapp, …). */
  chatbotFlows<T = unknown>(channel: string): Promise<T> {
    return this.call<T>('GET', `${this.channelPrefix(channel)}/flows`);
  }

  /** POST /{channel}/flows/run — run a flow for a contact (outbound). */
  runChatbotFlow<T = unknown>(channel: string, contactId: string, flowId: string): Promise<T> {
    return this.call<T>('POST', `${this.channelPrefix(channel)}/flows/run`, {
      contact_id: contactId,
      flow_id: flowId,
    });
  }

  /** POST /{channel}/contacts/send — send a message to a contact (chargeable). */
  sendChatbotMessage<T = unknown>(
    channel: string,
    contactId: string,
    message: unknown,
  ): Promise<T> {
    return this.call<T>('POST', `${this.channelPrefix(channel)}/contacts/send`, {
      contact_id: contactId,
      message,
    });
  }

  // ── Automation 360 / Verifier / Pop-ups ───────────────────────────────────

  /** GET /a360/autoresponders/list — Automation 360 flows. */
  a360Flows<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'a360/autoresponders/list');
  }

  /** GET /a360/autoresponders/{id} — statistics on an Automation 360 flow. */
  a360Flow<T = unknown>(id: string): Promise<T> {
    return this.call<T>('GET', `a360/autoresponders/${id}`);
  }

  /** GET /verifier-service/check-list — verified mailing lists. */
  verifierLists<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'verifier-service/check-list');
  }

  /** POST /verifier-service/send-single-to-verify — verify one email (consumes credit). */
  verifyEmail<T = unknown>(email: string): Promise<T> {
    return this.call<T>('POST', 'verifier-service/send-single-to-verify', { email });
  }

  /** GET /v2/pop-ups/public/api/widgets/list — pop-up projects. */
  popupProjects<T = unknown>(): Promise<T> {
    return this.call<T>('GET', 'v2/pop-ups/public/api/widgets/list');
  }
}
