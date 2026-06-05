/** OLX Partner API base URL (authenticated REST endpoints). */
export const OLX_BASE_URL = 'https://www.olx.ua/api/partner';

/** Absolute OAuth2 token endpoint (outside the partner base path). */
export const OLX_TOKEN_URL = 'https://www.olx.ua/api/open/oauth/token';

/** API version header value sent on every authenticated call. */
export const OLX_API_VERSION = '2.0';

/** Pre-issued access token; when set it is used directly (skips client_credentials). */
export const OLX_ACCESS_TOKEN_ENV = 'OLX_ACCESS_TOKEN';

/** OAuth2 client id for the client_credentials grant. */
export const OLX_CLIENT_ID_ENV = 'OLX_CLIENT_ID';

/** OAuth2 client secret for the client_credentials grant. */
export const OLX_CLIENT_SECRET_ENV = 'OLX_CLIENT_SECRET';
