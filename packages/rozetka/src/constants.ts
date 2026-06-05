/** Rozetka Marketplace seller API base URL. */
export const ROZETKA_BASE_URL = 'https://api.seller.rozetka.com.ua';

/** Pre-issued 24h Bearer token (skips login when set). */
export const ROZETKA_TOKEN_ENV = 'ROZETKA_TOKEN';

/** Seller account username for login (used with ROZETKA_PASSWORD). */
export const ROZETKA_USERNAME_ENV = 'ROZETKA_USERNAME';

/** Seller account password for login (base64-encoded before sending). */
export const ROZETKA_PASSWORD_ENV = 'ROZETKA_PASSWORD';
