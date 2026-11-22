import { ZAKAT_CURRENCIES, type ZakatCurrency } from '@/shared/zakat/types';

const BY_CURRENCY: Record<string, string> = {
  EUR: 'FR DE ES IT PT BE NL LU IE AT FI GR SK SI EE LV LT CY MT HR AD MC SM VA',
  XOF: 'SN ML BF CI NE TG BJ GW',
  XAF: 'CM TD CF CG GA GQ',
  USD: 'US EC SV PR',
  GBP: 'GB',
  SAR: 'SA', AED: 'AE', QAR: 'QA', KWD: 'KW', BHD: 'BH', OMR: 'OM', JOD: 'JO',
  MAD: 'MA EH', DZD: 'DZ', TND: 'TN', LYD: 'LY', EGP: 'EG', MRU: 'MR', GNF: 'GN', NGN: 'NG', GMD: 'GM',
  TRY: 'TR', IDR: 'ID', MYR: 'MY', PKR: 'PK', BDT: 'BD', INR: 'IN', CAD: 'CA', CHF: 'CH LI', AUD: 'AU',
};

const COUNTRY_TO_CURRENCY = new Map<string, ZakatCurrency>();
for (const [cur, list] of Object.entries(BY_CURRENCY)) {
  if (!ZAKAT_CURRENCIES.some((c) => c.code === cur)) continue;
  for (const c of list.split(' ')) COUNTRY_TO_CURRENCY.set(c, cur as ZakatCurrency);
}

export const currencyForCountry = (code: string | null | undefined): ZakatCurrency | null =>
  (code && COUNTRY_TO_CURRENCY.get(code.toUpperCase())) || null;

// Repli sans serveur : région de la langue du navigateur (fr-SN), puis fuseau horaire.
const TZ_TO_COUNTRY: Record<string, string> = {
  'Africa/Dakar': 'SN', 'Africa/Bamako': 'ML', 'Africa/Abidjan': 'CI', 'Africa/Ouagadougou': 'BF', 'Africa/Niamey': 'NE',
  'Africa/Lome': 'TG', 'Africa/Porto-Novo': 'BJ', 'Africa/Bissau': 'GW', 'Africa/Douala': 'CM', 'Africa/Ndjamena': 'TD',
  'Africa/Libreville': 'GA', 'Africa/Brazzaville': 'CG', 'Africa/Casablanca': 'MA', 'Africa/Algiers': 'DZ', 'Africa/Tunis': 'TN',
  'Africa/Tripoli': 'LY', 'Africa/Cairo': 'EG', 'Africa/Nouakchott': 'MR', 'Africa/Conakry': 'GN', 'Africa/Lagos': 'NG',
  'Africa/Banjul': 'GM', 'Europe/Paris': 'FR', 'Europe/Brussels': 'BE', 'Europe/Berlin': 'DE', 'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT', 'Europe/London': 'GB', 'Europe/Zurich': 'CH', 'Europe/Istanbul': 'TR', 'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE', 'Asia/Qatar': 'QA', 'Asia/Kuwait': 'KW', 'Asia/Bahrain': 'BH', 'Asia/Muscat': 'OM', 'Asia/Amman': 'JO',
  'Asia/Jakarta': 'ID', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Kolkata': 'IN',
  'America/Toronto': 'CA', 'America/Montreal': 'CA', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Los_Angeles': 'US',
  'Australia/Sydney': 'AU', 'Australia/Melbourne': 'AU',
};

export function guessCountryOnDevice(): string | null {
  try {
    for (const l of navigator.languages ?? [navigator.language]) {
      const m = /^[a-z]{2,3}-([A-Za-z]{2})\b/.exec(l);
      if (m && currencyForCountry(m[1])) return m[1].toUpperCase();
    }
    return TZ_TO_COUNTRY[Intl.DateTimeFormat().resolvedOptions().timeZone] ?? null;
  } catch {
    return null;
  }
}
