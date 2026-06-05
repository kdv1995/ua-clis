/** Robota.ua public API base URL. Override via ROBOTA_BASE_URL. */
export const ROBOTA_BASE_URL = 'https://api.robota.ua';

/** Environment variable for overriding the API base URL. */
export const ROBOTA_BASE_URL_ENV = 'ROBOTA_BASE_URL';

/**
 * Optional bearer token. Public reads work without it; when set it is sent as
 * `Authorization: Bearer {token}` so authenticated reads also succeed.
 */
export const ROBOTA_TOKEN_ENV = 'ROBOTA_TOKEN';
