type L = 'fr' | 'en' | 'ar';

const WIND_DIRS: Record<L, string[]> = {
  fr: ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'],
  en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
  ar: ['شمال', 'شمال شرقي', 'شرق', 'جنوب شرقي', 'جنوب', 'جنوب غربي', 'غرب', 'شمال غربي'],
};

/** Direction du vent (point cardinal) dans la langue de la page. */
export function getWindDir(deg: number, locale: L): string {
  const dirs = WIND_DIRS[locale] ?? WIND_DIRS.fr;
  return dirs[Math.round(deg / 45) % 8] ?? dirs[0];
}
