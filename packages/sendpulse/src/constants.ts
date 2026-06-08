/** SendPulse API base URL; override with SENDPULSE_BASE_URL. */
export const SENDPULSE_BASE_URL = 'https://api.sendpulse.com';

/** Env var name for overriding the base URL. */
export const SENDPULSE_BASE_URL_ENV = 'SENDPULSE_BASE_URL';

/** OAuth2 client id for the client_credentials grant (Settings → API). */
export const SENDPULSE_CLIENT_ID_ENV = 'SENDPULSE_CLIENT_ID';

/** OAuth2 client secret for the client_credentials grant (Settings → API). */
export const SENDPULSE_CLIENT_SECRET_ENV = 'SENDPULSE_CLIENT_SECRET';

/**
 * Chatbot channel aliases → API path prefix. Each messenger chatbot has its own
 * server prefix under https://api.sendpulse.com (e.g. /telegram, /whatsapp).
 * Both the canonical name and short codes (matching SendPulse's own codes) map
 * to the same prefix. Note: the Viber *chatbot* lives at viber/chatbots, which
 * is distinct from the Viber *marketing* API at /viber.
 */
export const CHATBOT_CHANNELS = {
  telegram: 'telegram',
  tg: 'telegram',
  whatsapp: 'whatsapp',
  wa: 'whatsapp',
  instagram: 'instagram',
  ig: 'instagram',
  messenger: 'messenger',
  fb: 'messenger',
  facebook: 'messenger',
  viber: 'viber/chatbots',
  tiktok: 'tiktok',
  tt: 'tiktok',
  livechat: 'live-chat',
} as const;

/** Accepted chatbot channel alias. */
export type ChatbotChannel = keyof typeof CHATBOT_CHANNELS;
