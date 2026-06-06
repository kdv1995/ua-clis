/** Delivery (delivery-auto.com) public API base URL. */
export const DELIVERY_BASE_URL =
  process.env.DELIVERY_BASE_URL ?? 'https://www.delivery-auto.com';

/** Environment variable holding the API public key (attached to signed requests). */
export const DELIVERY_PUBLIC_KEY_ENV = 'DELIVERY_PUBLIC_KEY';

/** Environment variable holding the API secret key (HMAC-SHA256 signing key). */
export const DELIVERY_SECRET_KEY_ENV = 'DELIVERY_SECRET_KEY';
