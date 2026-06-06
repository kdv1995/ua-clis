/** Zakaz.ua stores API root. Serves grocery catalogs for major UA chains. */
export const ZAKAZ_BASE_URL = 'https://stores-api.zakaz.ua';

/** Environment variable overriding the base URL (e.g. for staging). */
export const ZAKAZ_BASE_URL_ENV = 'ZAKAZ_BASE_URL';

/**
 * Realistic browser User-Agent. The Zakaz.ua API is semi-public (no formal
 * docs) and some endpoints reject non-browser clients.
 */
export const ZAKAZ_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
