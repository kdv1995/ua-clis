/** DPS Electronic Cabinet base URL (open registers live under /ws/api/public). */
export const DPS_BASE_URL = 'https://cabinet.tax.gov.ua';

/** Environment variable overriding the base URL (e.g. for staging). */
export const DPS_BASE_URL_ENV = 'DPS_BASE_URL';

/** Environment variable holding the Electronic Cabinet open-part token. */
export const DPS_TOKEN_ENV = 'DPS_TOKEN';

/** User-Agent sent on every request. */
export const DPS_USER_AGENT = 'ua-cli/0.1 (+https://github.com/ua-cli)';
