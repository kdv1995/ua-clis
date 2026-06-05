/** Env var holding the store base URL, e.g. https://yourstore.horoshop.ua */
export const HOROSHOP_DOMAIN_ENV = 'HOROSHOP_DOMAIN';

/** Env var holding the store login (used to fetch a token). */
export const HOROSHOP_LOGIN_ENV = 'HOROSHOP_LOGIN';

/** Env var holding the store password (used to fetch a token). */
export const HOROSHOP_PASSWORD_ENV = 'HOROSHOP_PASSWORD';

/** Env var holding a pre-issued token; when set it bypasses login. */
export const HOROSHOP_TOKEN_ENV = 'HOROSHOP_TOKEN';

/** API path prefix appended to the store base URL. */
export const HOROSHOP_API_PREFIX = '/api';
