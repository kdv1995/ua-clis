/** LiqPay API host. Server-server calls hit /api/request; checkout uses /api/3/checkout. */
export const LIQPAY_BASE_URL = 'https://www.liqpay.ua';

/** Server-server JSON-over-form endpoint. */
export const LIQPAY_REQUEST_PATH = '/api/request';

/** Client redirect endpoint for the hosted checkout page. */
export const LIQPAY_CHECKOUT_URL = 'https://www.liqpay.ua/api/3/checkout';

/** LiqPay API version pinned into every signed params object. */
export const LIQPAY_VERSION = 3;

/** Environment variable holding the merchant public key. */
export const LIQPAY_PUBLIC_KEY_ENV = 'LIQPAY_PUBLIC_KEY';

/** Environment variable holding the merchant private (secret) key. */
export const LIQPAY_PRIVATE_KEY_ENV = 'LIQPAY_PRIVATE_KEY';
