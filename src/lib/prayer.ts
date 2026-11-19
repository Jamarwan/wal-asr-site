import Coordinates from '@shared/adhan/Coordinates';
import CalculationMethod from '@shared/adhan/CalculationMethod';
import { Madhab } from '@shared/adhan/Madhab';
import PrayerTimes from '@shared/adhan/PrayerTimes';
import Qibla from '@shared/adhan/Qibla';
import { getLocationCalendarDate, getLocationDateParts } from '@shared/timeZoneUtils';

export const METHOD_KEYS = [
  'MuslimWorldLeague', 'UmmAlQura', 'Egyptian', 'Karachi', 'NorthAmerica', 'Dubai', 'Qatar',
  'Kuwait', 'Singapore', 'MoonsightingCommittee', 'Turkey', 'Tehran', 'Jafari',
] as const;
export type MethodKey = (typeof METHOD_KEYS)[number];

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface PrayerInput {
  lat: number;
  lon: number;
  timeZone: string;
  /** Jour civil du lieu, AAAA-MM-JJ */
  dateIso: string;
  method: MethodKey;
  madhab: 'shafi' | 'hanafi';
}

export interface PrayerOutput {
  times: Record<PrayerKey, Date>;
  qiblaDeg: number;
  isFriday: boolean;
}

export function computePrayerTimes(i: PrayerInput): PrayerOutput {
  const [y, m, d] = i.dateIso.split('-').map(Number);
  const anchor = getLocationCalendarDate(y, m, d, i.timeZone);
  const coords = new Coordinates(i.lat, i.lon);
  const factory = (CalculationMethod as unknown as Record<string, () => any>)[i.method];
  const params = (factory ?? CalculationMethod.MuslimWorldLeague)();
  params.madhab = i.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  const pt = new PrayerTimes(coords, anchor, params);
  const parts = getLocationDateParts(anchor, i.timeZone);
  const weekday = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  return {
    times: { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha },
    qiblaDeg: Qibla(coords),
    isFriday: weekday === 5,
  };
}

export function todayIso(timeZone?: string): string {
  const p = getLocationDateParts(new Date(), timeZone);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

export function formatClock(d: Date, timeZone: string, locale: string): string {
  const loc = locale === 'ar' ? 'ar-u-nu-arab' : locale;
  return new Intl.DateTimeFormat(loc, { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
}
