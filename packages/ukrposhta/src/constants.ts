/** Ukrposhta eCom API base URL (overridable via UKRPOSHTA_BASE_URL). */
export const UKRPOSHTA_BASE_URL_DEFAULT = 'https://www.ukrposhta.ua/ecom/0.0.1';

/** Environment variable holding the per-contract Bearer token. */
export const UKRPOSHTA_BEARER_ENV = 'UKRPOSHTA_BEARER';

/** Environment variable holding the counterparty token (used as ?token=). */
export const UKRPOSHTA_TOKEN_ENV = 'UKRPOSHTA_TOKEN';

/** Environment variable that overrides the base URL. */
export const UKRPOSHTA_BASE_URL_ENV = 'UKRPOSHTA_BASE_URL';
