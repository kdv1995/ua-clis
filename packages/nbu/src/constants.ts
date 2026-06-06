/** National Bank of Ukraine open-data host. Statistics live under /NBUStatService/. */
export const NBU_BASE_URL = 'https://bank.gov.ua';

/** Environment variable overriding the base URL (e.g. for a mirror). */
export const NBU_BASE_URL_ENV = 'NBU_BASE_URL';

/**
 * bank.gov.ua returns 403 to obvious bot User-Agents, so requests present a
 * realistic desktop browser UA.
 */
export const NBU_USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

/** Current/historical official rates against UAH. valcode + date narrow the result. */
export const EXCHANGE_PATH = '/NBUStatService/v1/statdirectory/exchange?json';

/** Alternative response format of the official rates directory. */
export const EXCHANGE_NEW_PATH = '/NBUStatService/v1/statdirectory/exchangenew?json';
