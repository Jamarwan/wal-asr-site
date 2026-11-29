import type { Locale } from '@/i18n/config';
import { getDict } from '@/i18n';

// Noms de lieux enregistrés dans le navigateur ou fixés par défaut : on les affiche dans la langue de la page.
const NAMES: Record<string, Record<Locale, string>> = {
  makkah: { fr: 'La Mecque', en: 'Makkah', ar: 'مكة المكرمة' },
  dakar: { fr: 'Dakar', en: 'Dakar', ar: 'داكار' },
};

/** Traduit « Ma position », « Makkah » et « Dakar » dans la langue de la page ; tout autre nom est renvoyé tel quel. */
export function localizePlaceName(name: string, locale: Locale): string {
  const mine = (['fr', 'en', 'ar'] as const).map((l) => getDict(l).prayer.myLocation);
  if (mine.includes(name)) return getDict(locale).prayer.myLocation;
  const hit = NAMES[name.trim().toLowerCase()];
  return hit ? hit[locale] : name;
}
