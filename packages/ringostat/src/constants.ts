import { getEnv } from '@ua-cli/core';

/**
 * Ringostat API base URL. Overridable via RINGOSTAT_BASE_URL for staging or a
 * project-specific host.
 */
export const RINGOSTAT_BASE_URL =
  getEnv('RINGOSTAT_BASE_URL') ?? 'https://api.ringostat.net';

/**
 * Environment variable holding the per-project Ringostat auth key. Ringostat
 * keys each request by `auth_key` in the JSON body (not an Authorization
 * header), so this is injected into the request payload.
 */
export const RINGOSTAT_API_KEY_ENV = 'RINGOSTAT_API_KEY';
