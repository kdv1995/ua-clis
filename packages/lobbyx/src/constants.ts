/** Lobby X site root. Open partner vacancy feeds live under /wp-json/. */
export const LOBBYX_BASE_URL = 'https://thelobbyx.com';

/** Environment variable overriding the base URL (e.g. for staging). */
export const LOBBYX_BASE_URL_ENV = 'LOBBYX_BASE_URL';

/** Friendly source name → open JSON vacancy feed path (no auth required). */
export const VACANCY_SOURCES: Record<string, string> = {
  arsenal: '/wp-json/arsenal.talantiv.in.ua/get-vacancies',
  rezerv: '/wp-json/rezerv-plus-miltech/get-vacancies',
  diia: '/wp-json/diia.gov.ua/education/get-new-vacancies',
};
