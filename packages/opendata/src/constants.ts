/** data.gov.ua portal root. The CKAN Action API lives under /api/3/action/. */
export const OPENDATA_BASE_URL = 'https://data.gov.ua';

/** Environment variable overriding the base URL (e.g. for a mirror or staging). */
export const OPENDATA_BASE_URL_ENV = 'OPENDATA_BASE_URL';

/**
 * Realistic browser User-Agent. The portal's HTML pages 403 obvious bots; the
 * /api/3/action/* JSON endpoints respond fine with a normal browser identity.
 */
export const OPENDATA_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
