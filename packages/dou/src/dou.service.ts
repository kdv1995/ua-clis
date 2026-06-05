import { Injectable } from '@nestjs/common';
import { HttpClient, parseRss, type RssFeed } from '@ua-cli/core';

export interface VacancyFilter {
  category?: string;
  city?: string;
  search?: string;
}

/**
 * Read-only client for DOU.ua job vacancies via the official public RSS feeds.
 * No authentication is required. Each method fetches XML and normalizes it via
 * the shared parseRss helper.
 */
@Injectable()
export class DouService {
  constructor(private readonly http: HttpClient) {}

  /** General vacancy feed, optionally filtered by category/city/free-text search. */
  async vacancies(filter: VacancyFilter = {}): Promise<RssFeed> {
    const xml = await this.http.get<string>('/vacancies/feeds/', {
      category: filter.category,
      city: filter.city,
      search: filter.search,
    });
    return parseRss(xml);
  }

  /** Per-company vacancy feed by DOU company slug, e.g. "ukrsibbank". */
  async companyFeed(company: string): Promise<RssFeed> {
    const xml = await this.http.get<string>(`/vacancies/${encodeURIComponent(company)}/feeds/`);
    return parseRss(xml);
  }

  /** Fetch and parse any DOU feed path directly (escape hatch). */
  async feed(path: string): Promise<RssFeed> {
    const xml = await this.http.get<string>(path);
    return parseRss(xml);
  }
}
