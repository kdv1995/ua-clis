/** Default UniTalk API base URL. Endpoint paths are mounted under it. Override with UNITALK_BASE_URL. */
export const UNITALK_BASE_URL_DEFAULT = 'https://api.unitalk.cloud/api';

/** Environment variable that overrides the API base URL (optional). */
export const UNITALK_BASE_URL_ENV = 'UNITALK_BASE_URL';

/** Environment variable holding the UniTalk API key (required, read lazily, sent as Bearer). */
export const UNITALK_API_KEY_ENV = 'UNITALK_API_KEY';
