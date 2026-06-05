/**
 * Default YouControl / YouScore API base URL. Treat as a placeholder default:
 * the production host and exact endpoint catalog are gated behind a commercial
 * contract + Swagger. Override via the YOUCONTROL_BASE_URL env var.
 */
export const YOUCONTROL_BASE_URL =
  process.env.YOUCONTROL_BASE_URL ?? 'https://api.youscore.com.ua';

/** Environment variable holding the account API key. */
export const YOUCONTROL_API_KEY_ENV = 'YOUCONTROL_API_KEY';
