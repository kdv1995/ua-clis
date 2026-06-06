/** Є-data API root (Ministry of Finance public-funds portal). */
export const SPENDING_BASE_URL = 'https://api.spending.gov.ua';

/** Environment variable overriding the base URL (e.g. for staging). */
export const SPENDING_BASE_URL_ENV = 'SPENDING_BASE_URL';

/**
 * Realistic browser User-Agent. The portal fronts its API behind protections
 * that reject obvious bot agents, so we present a normal desktop browser.
 */
export const SPENDING_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
