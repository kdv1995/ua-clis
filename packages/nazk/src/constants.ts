/** NAZK public open-API root. Asset-declaration endpoints live under /v2/. */
export const NAZK_BASE_URL = 'https://public-api.nazk.gov.ua';

/** Environment variable overriding the base URL (e.g. for staging). */
export const NAZK_BASE_URL_ENV = 'NAZK_BASE_URL';

/** Realistic browser User-Agent so the public API serves requests normally. */
export const NAZK_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
