import { Injectable } from '@nestjs/common';
import { HttpClient, parseRss, type RssFeed } from '@ua-cli/core';

export interface LatestOptions {
  /** Locale variant. 'ua' fetches the localized feed at /ua/rss. */
  locale?: 'ua';
  /** Optional feed type filter, e.g. 'vacancy' → /rss?type=vacancy. */
  type?: string;
}

/**
 * Read-only client for Layboard jobs-abroad listings via the public RSS feed.
 * No authentication is required. The feed is a small latest-items window that
 * mixes vacancies and resumes. Each method fetches XML and normalizes it via
 * the shared parseRss helper.
 */
@Injectable()
export class LayboardService {
  constructor(private readonly http: HttpClient) {}

  /** Latest vacancies + resumes feed, optionally localized and filtered by type. */
  async latest(opts: LatestOptions = {}): Promise<RssFeed> {
    const path = opts.locale === 'ua' ? '/ua/rss' : '/rss';
    const xml = await this.http.get<string>(path, { type: opts.type });
    return parseRss(xml);
  }

  /** Fetch and parse any Layboard feed path directly (escape hatch). */
  async feed(path: string): Promise<RssFeed> {
    const xml = await this.http.get<string>(path);
    return parseRss(xml);
  }
}
