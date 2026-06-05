/** DIM.RIA / RIA developers API base URL. */
export const DIMRIA_BASE_URL = 'https://developers.ria.com';

/**
 * Environment variables holding the RIA developers API key, in priority order.
 * RIA issues one key for its AUTO.RIA / DIM.RIA APIs, so AUTORIA_API_KEY is a
 * valid fallback alias for DIMRIA_API_KEY.
 */
export const DIMRIA_API_KEY_ENVS = ['DIMRIA_API_KEY', 'AUTORIA_API_KEY'];
