/**
 * Default Talent.UA API base URL.
 *
 * IMPORTANT: this default is a best guess and MUST be verified against the
 * official docs at https://talentuaen.docs.apiary.io (or by requesting access
 * via info@talent.ua). Override it with the TALENTUA_BASE_URL env var once the
 * real host is confirmed.
 */
export const TALENTUA_BASE_URL_DEFAULT = 'https://api.talent.ua';

/** Environment variable that overrides the API base URL (optional). */
export const TALENTUA_BASE_URL_ENV = 'TALENTUA_BASE_URL';

/** Environment variable holding the Talent.UA API key (required, read lazily). */
export const TALENTUA_API_KEY_ENV = 'TALENTUA_API_KEY';
