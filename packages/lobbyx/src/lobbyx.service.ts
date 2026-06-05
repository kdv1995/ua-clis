import { Injectable } from '@nestjs/common';
import { ConfigError, HttpClient, type Query } from '@ua-cli/core';
import { VACANCY_SOURCES } from './constants';

/**
 * Thin client over Lobby X open partner vacancy feeds. These endpoints live
 * under /wp-json/, return live vacancy JSON, and require no authentication.
 * The inbound hirefire/* write API is key-gated and out of scope here.
 */
@Injectable()
export class LobbyXService {
  constructor(private readonly http: HttpClient) {}

  /** Fetch the live vacancy JSON for a known partner source. */
  vacancies<T = unknown>(source = 'arsenal'): Promise<T> {
    const path = VACANCY_SOURCES[source];
    if (!path) {
      const known = Object.keys(VACANCY_SOURCES).join(', ');
      throw new ConfigError(`Unknown source "${source}". Known sources: ${known}`);
    }
    return this.http.get<T>(path);
  }

  /**
   * Generic escape hatch: GET any open feed under /wp-json/ by its path,
   * forwarding optional props as query parameters.
   */
  call<T = unknown>(path: string, props: Record<string, unknown> = {}): Promise<T> {
    return this.http.get<T>(`/wp-json/${path.replace(/^\/+/, '')}`, props as Query);
  }
}
