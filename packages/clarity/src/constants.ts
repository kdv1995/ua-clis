/**
 * Clarity Project API base URL. Default is best-effort; VERIFY against Clarity's
 * official API docs/GitHub before production use and override via CLARITY_BASE_URL.
 */
export const CLARITY_BASE_URL_DEFAULT = 'https://clarity-project.info/api';

/** Environment variable that overrides the API base URL. */
export const CLARITY_BASE_URL_ENV = 'CLARITY_BASE_URL';

/** Environment variable holding the Clarity Project API key. */
export const CLARITY_API_KEY_ENV = 'CLARITY_API_KEY';
