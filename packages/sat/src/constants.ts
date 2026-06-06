/** SAT (Transport Company SAT) courier API base URL. Override with SAT_BASE_URL. */
export const SAT_BASE_URL_DEFAULT = 'https://www.sat.ua';

/** Optional environment variable overriding the base URL. */
export const SAT_BASE_URL_ENV = 'SAT_BASE_URL';

/**
 * Environment variable holding the personal API key issued by SAT.
 * Injected as the `apiKey` query param on GET/DELETE requests and into the
 * JSON body on POST/PUT requests. Read lazily so --help works without it.
 */
export const SAT_API_KEY_ENV = 'SAT_API_KEY';
