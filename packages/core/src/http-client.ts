import { ApiError } from './errors';

export type QueryValue = string | number | boolean | undefined | null;
export type Query = Record<string, QueryValue | QueryValue[]>;

export interface HttpClientOptions {
  /** Base URL every request is resolved against, e.g. https://api.novaposhta.ua */
  baseUrl: string;
  /** Headers sent on every request (Content-Type, static API headers, etc.). */
  defaultHeaders?: Record<string, string>;
  /** Per-request timeout in milliseconds. Default 30000. */
  timeoutMs?: number;
  /** Number of automatic retries on 429/5xx/network errors. Default 2. */
  retries?: number;
  /** Base backoff in ms between retries (exponential). Default 300. */
  retryBackoffMs?: number;
}

export interface RequestOptions {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  query?: Query;
  /** JSON body (object) — serialized as application/json. */
  body?: unknown;
  /** Raw, already-encoded body (e.g. form-urlencoded). Overrides `body`. */
  rawBody?: string;
  headers?: Record<string, string>;
}

/**
 * A small, dependency-free HTTP client over the global fetch (Node >= 18).
 *
 * Responsibilities are deliberately deterministic (no business logic):
 * URL/query building, JSON (de)serialization, timeouts, retry with backoff on
 * transient failures, and normalizing non-2xx responses into ApiError.
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly defaultHeaders: Record<string, string>;
  private readonly timeoutMs: number;
  private readonly retries: number;
  private readonly retryBackoffMs: number;

  constructor(options: HttpClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/+$/, '');
    this.defaultHeaders = options.defaultHeaders ?? {};
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.retries = options.retries ?? 2;
    this.retryBackoffMs = options.retryBackoffMs ?? 300;
  }

  get<T = unknown>(path: string, query?: Query, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'GET', path, query, headers });
  }

  post<T = unknown>(path: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'POST', path, body, headers });
  }

  put<T = unknown>(path: string, body?: unknown, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'PUT', path, body, headers });
  }

  delete<T = unknown>(path: string, query?: Query, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'DELETE', path, query, headers });
  }

  /** Build a fully-qualified URL from a path and query object. */
  buildUrl(path: string, query?: Query): string {
    const base = /^https?:\/\//i.test(path)
      ? path
      : `${this.baseUrl}/${path.replace(/^\/+/, '')}`;
    if (!query) {
      return base;
    }
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) {
        continue;
      }
      const values = Array.isArray(value) ? value : [value];
      for (const v of values) {
        if (v === undefined || v === null) {
          continue;
        }
        params.append(key, String(v));
      }
    }
    const qs = params.toString();
    return qs ? `${base}${base.includes('?') ? '&' : '?'}${qs}` : base;
  }

  async request<T = unknown>(options: RequestOptions): Promise<T> {
    const url = this.buildUrl(options.path, options.query);
    const headers: Record<string, string> = { ...this.defaultHeaders, ...options.headers };

    let payload: string | undefined;
    if (options.rawBody !== undefined) {
      payload = options.rawBody;
    } else if (options.body !== undefined) {
      payload = JSON.stringify(options.body);
      if (!headers['Content-Type'] && !headers['content-type']) {
        headers['Content-Type'] = 'application/json';
      }
    }

    let lastError: unknown;
    for (let attempt = 0; attempt <= this.retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);
      try {
        const response = await fetch(url, {
          method: options.method,
          headers,
          body: payload,
          signal: controller.signal,
        });

        const text = await response.text();
        const parsed = parseBody(text, response.headers.get('content-type'));

        if (!response.ok) {
          // Retry transient upstream failures; surface everything else.
          if (isRetriableStatus(response.status) && attempt < this.retries) {
            lastError = new ApiError(
              `HTTP ${response.status} from ${options.method} ${url}`,
              response.status,
              parsed,
              { method: options.method, url },
            );
            await delay(this.retryBackoffMs * 2 ** attempt);
            continue;
          }
          throw new ApiError(
            describeStatus(response.status, parsed, options.method, url),
            response.status,
            parsed,
            { method: options.method, url },
          );
        }

        return parsed as T;
      } catch (err) {
        // Network/abort errors are retriable; ApiError already handled above.
        if (err instanceof ApiError) {
          throw err;
        }
        lastError = err;
        if (attempt < this.retries) {
          await delay(this.retryBackoffMs * 2 ** attempt);
          continue;
        }
        const message =
          err instanceof Error && err.name === 'AbortError'
            ? `Request to ${url} timed out after ${this.timeoutMs}ms`
            : `Network error calling ${options.method} ${url}: ${
                err instanceof Error ? err.message : String(err)
              }`;
        throw new ApiError(message, 0, undefined, { method: options.method, url });
      } finally {
        clearTimeout(timer);
      }
    }

    // Unreachable in practice, but keeps the type checker satisfied.
    throw lastError instanceof Error
      ? lastError
      : new ApiError(`Request to ${url} failed`, 0, undefined, {
          method: options.method,
          url,
        });
  }
}

function isRetriableStatus(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

function describeStatus(status: number, body: unknown, method: string, url: string): string {
  const base = `HTTP ${status} from ${method} ${url}`;
  if (body && typeof body === 'object') {
    const maybeMessage =
      (body as Record<string, unknown>).message ??
      (body as Record<string, unknown>).errText ??
      (body as Record<string, unknown>).error;
    if (typeof maybeMessage === 'string') {
      return `${base}: ${maybeMessage}`;
    }
  }
  return base;
}

function parseBody(text: string, contentType: string | null): unknown {
  if (text === '') {
    return undefined;
  }
  const looksJson = contentType?.includes('json') || /^[\[{]/.test(text.trim());
  if (looksJson) {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
