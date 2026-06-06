/**
 * Environment variable holding the SalesDrive account base URL. REQUIRED:
 * the API is served from a per-account subdomain (e.g. https://yourshop.salesdrive.me).
 */
export const SALESDRIVE_BASE_URL_ENV = 'SALESDRIVE_BASE_URL';

/** Fallback base URL so `--help`/offline discovery work without env configured. */
export const SALESDRIVE_DEFAULT_BASE_URL = 'https://api.salesdrive.me';

/** Environment variable holding the "form" API key from a SalesDrive form/integration. */
export const SALESDRIVE_FORM_KEY_ENV = 'SALESDRIVE_FORM_KEY';
