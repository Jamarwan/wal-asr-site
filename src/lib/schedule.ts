import { computePrayerTimes, type MethodKey, type PrayerKey, type PrayerOutput } from './prayer';

const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`;
};

export const PRAYERS: Exclude<PrayerKey, 'sunrise'>[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface Slot { key: Exclude<PrayerKey, 'sunrise'>; at: Date }

export interface Schedule {
  today: PrayerOutput;
  prev: Slot | null;
  next: Slot | null;
  progress: number; // 0..1 entre prev et next
}

export function buildSchedule(opts: { lat: number; lon: number; timeZone: string; todayIso: string; method: MethodKey; madhab: 'shafi' | 'hanafi'; now: number }): Schedule {
  const base = { lat: opts.lat, lon: opts.lon, timeZone: opts.timeZone, method: opts.method, madhab: opts.madhab };
  const days = [-1, 0, 1].map((n) => computePrayerTimes({ ...base, dateIso: addDays(opts.todayIso, n) }));
  const slots: Slot[] = days.flatMap((d) => PRAYERS.map((key) => ({ key, at: d.times[key] })));
  slots.sort((a, b) => a.at.getTime() - b.at.getTime());
  const idx = slots.findIndex((s) => s.at.getTime() > opts.now);
  const next = idx >= 0 ? slots[idx] : null;
  const prev = idx > 0 ? slots[idx - 1] : null;
  const progress = prev && next ? Math.min(1, Math.max(0, (opts.now - prev.at.getTime()) / (next.at.getTime() - prev.at.getTime()))) : 0;
  return { today: days[1], prev, next, progress };
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
