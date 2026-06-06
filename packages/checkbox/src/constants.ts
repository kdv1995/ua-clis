/** Checkbox ПРРО (fiscalization) API base URL. Override with CHECKBOX_BASE_URL. */
export const CHECKBOX_BASE_URL = 'https://api.checkbox.ua';

/** Env var overriding the base URL (e.g. a staging/dev cluster). */
export const CHECKBOX_BASE_URL_ENV = 'CHECKBOX_BASE_URL';

/** Pre-issued Bearer token (skips signin when set). */
export const CHECKBOX_TOKEN_ENV = 'CHECKBOX_TOKEN';

/** Cashier login for signin (used with CHECKBOX_PASSWORD). */
export const CHECKBOX_LOGIN_ENV = 'CHECKBOX_LOGIN';

/** Cashier password for signin (used with CHECKBOX_LOGIN). */
export const CHECKBOX_PASSWORD_ENV = 'CHECKBOX_PASSWORD';

/** Cashier PIN code for signinPinCode (alternative to login/password). */
export const CHECKBOX_PIN_ENV = 'CHECKBOX_PIN';

/** Cash register licence key — sent on every request as X-License-Key. */
export const CHECKBOX_LICENSE_KEY_ENV = 'CHECKBOX_LICENSE_KEY';

/** Client identifier sent as X-Client-Name on every request. */
export const CHECKBOX_CLIENT_NAME_ENV = 'CHECKBOX_CLIENT_NAME';

/** Default X-Client-Name when CHECKBOX_CLIENT_NAME is not set. */
export const CHECKBOX_DEFAULT_CLIENT_NAME = 'ua-cli/0.1';
