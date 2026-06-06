/** PrivatBank public API root. Exchange-rate endpoints require no auth. */
export const PRIVATBANK_BASE_URL = 'https://api.privatbank.ua';

/** Environment variable overriding the base URL (e.g. for a proxy/mirror). */
export const PRIVATBANK_BASE_URL_ENV = 'PRIVATBANK_BASE_URL';

/** Default course id for current rates. 5 = cash, 11 = cashless (non-cash). */
export const DEFAULT_COURSID = 5;
