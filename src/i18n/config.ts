export const LOCALES = ['fr', 'en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'fr';
export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');
export const LOCALE_LABEL: Record<Locale, string> = { fr: 'Français', en: 'English', ar: 'العربية' };

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://walasr.vercel.app').replace(/\/$/, '');
export const REPO_URL = 'https://github.com/Jamarwan/wal-asr';
export const APK_URL = `${REPO_URL}/releases/latest/download/walasr.apk`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const OBTAINIUM_URL =
  'https://apps.obtainium.imranr.dev/redirect?r=obtainium://app/%7B%22id%22%3A%22com.walasr.app%22%2C%22url%22%3A%22https%3A%2F%2Fgithub.com%2FJamarwan%2Fwal-asr%22%7D';

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const num = (v: string | number, l: Locale) =>
  l === 'ar' ? String(v).replace(/[0-9]/g, (d) => AR_DIGITS[+d]) : String(v);
