/** Default TurboSMS REST API base URL. Overridable via the TURBOSMS_BASE_URL env var. */
export const TURBOSMS_BASE_URL = 'https://api.turbosms.ua';

/** Environment variable that overrides the base URL (e.g. for a staging host). */
export const TURBOSMS_BASE_URL_ENV = 'TURBOSMS_BASE_URL';

/** Environment variable holding the API token (sent as the Authorization: Bearer header). */
export const TURBOSMS_TOKEN_ENV = 'TURBOSMS_TOKEN';
