'use client';
import { useEffect, useMemo, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { METHOD_KEYS, PRAYER_KEYS, computePrayerTimes, formatClock, todayIso, type MethodKey } from '@/lib/prayer';
import PlacePicker, { type Place } from './PlacePicker';
import ConcordancePanel from './prayer/ConcordancePanel';
import { localizePlaceName } from '@/lib/placeName';

const MAKKAH: Place = { name: 'Makkah', lat: 21.4225, lon: 39.8262, timeZone: 'Asia/Riyadh' };

export default function PrayerTool({ locale, d }: { locale: Locale; d: Dict }) {
  const t = d.prayer;
  const [place, setPlace] = useState<Place>(MAKKAH);
  const [method, setMethod] = useState<MethodKey>('MuslimWorldLeague');
  const [madhab, setMadhab] = useState<'shafi' | 'hanafi'>('shafi');
  const [date, setDate] = useState('');
  const [now, setNow] = useState<number>(0);

  useEffect(() => {
    setDate(todayIso(place.timeZone));
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, [place.timeZone]);

  const out = useMemo(() => {
    if (!date) return null;
    try {
      return computePrayerTimes({ lat: place.lat, lon: place.lon, timeZone: place.timeZone, dateIso: date, method, madhab });
    } catch {
      return null;
    }
  }, [place, method, madhab, date]);

  const nextKey = out && date === todayIso(place.timeZone)
    ? PRAYER_KEYS.filter((k) => k !== 'sunrise').find((k) => out.times[k].getTime() > now)
    : undefined;

  return (
    <div>
      <PlacePicker
        lang={locale}
        onPick={setPlace}
        labels={{ city: t.city, placeholder: t.cityPlaceholder, search: t.search, myLocation: t.myLocation, locating: t.locating, geoDenied: t.geoDenied, searching: t.searching, noResult: t.noResult }}
      />
      <div className="form" style={{ marginTop: 20 }}>
        <label>
          {t.method}
          <select value={method} onChange={(e) => setMethod(e.target.value as MethodKey)}>
            {METHOD_KEYS.map((k) => <option key={k} value={k}>{t.methods[k]}</option>)}
          </select>
        </label>
        <label>
          {t.madhab}
          <select value={madhab} onChange={(e) => setMadhab(e.target.value as 'shafi' | 'hanafi')}>
            <option value="shafi">{t.shafi}</option>
            <option value="hanafi">{t.hanafi}</option>
          </select>
        </label>
        <label>
          {t.date}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      {out && (
        <div className="card gold" style={{ marginTop: 24 }}>
          <h2 style={{ fontSize: '1.3rem' }}>{localizePlaceName(place.name, locale)}</h2>
          <p className="small muted">{t.timezone} : <span className="ltr">{place.timeZone}</span></p>
          <table className="times">
            <tbody>
              {PRAYER_KEYS.map((k) => (
                <tr key={k} className={k === nextKey ? 'next' : undefined}>
                  <td>{k === 'dhuhr' && out.isFriday ? t.jumuah : t.names[k]}</td>
                  <td><span className="ltr">{formatClock(out.times[k], place.timeZone, locale)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p style={{ marginTop: 16, marginBottom: 0 }}>
            {t.qibla} : <strong><span className="ltr">{num(out.qiblaDeg.toFixed(1), locale)}</span>{t.qiblaUnit}</strong>
          </p>
        </div>
      )}
      {out && (
        <ConcordancePanel locale={locale} place={{ ...place, name: localizePlaceName(place.name, locale) }} method={method} madhab={madhab} dateIso={date} times={out.times} methodFallback={t.methods[method]} />
      )}
      <p className="small muted" style={{ marginTop: 16 }}>{d.tools.disclaimer}</p>
    </div>
  );
}
