import { Injectable } from '@nestjs/common';
import { HttpClient, parseRss, type RssFeed } from '@ua-cli/core';

export interface VacancyFilter {
  primaryKeyword?: string;
  expLevel?: string;
  location?: string;
  salary?: string;
}

/**
 * Read-only client for Djinni job vacancies via the public RSS feed.
 * No authentication is required. Each method fetches XML and normalizes it via
 * the shared parseRss helper.
 */
@Injectable()
export class DjinniService {
  constructor(private readonly http: HttpClient) {}

  /** Public vacancy feed, optionally filtered by tech/experience/location/salary. */
  async vacancies(filter: VacancyFilter = {}): Promise<RssFeed> {
    const xml = await this.http.get<string>('/jobs/rss/', {
      primary_keyword: filter.primaryKeyword,
      exp_level: filter.expLevel,
      location: filter.location,
      salary: filter.salary,
    });
    return parseRss(xml);
  }

  /** Fetch and parse any Djinni feed path directly (escape hatch). */
  async feed(path: string): Promise<RssFeed> {
    const xml = await this.http.get<string>(path);
    return parseRss(xml);
  }
}
