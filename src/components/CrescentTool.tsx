'use client';
import { useEffect, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { calculateCrescentVisibility, calculateKaabaCrescentVisibility, type CrescentVisibilityResult } from '@shared/crescentVisibility';
import { todayIso, formatClock } from '@/lib/prayer';
import UmmAlQuraSection from './uaq/UmmAlQuraSection';
import PlacePicker, { type Place } from './PlacePicker';

export default function CrescentTool({ locale, d }: { locale: Locale; d: Dict }) {
  const t = d.crescent;
  const [useMecca, setUseMecca] = useState(true);
  const [place, setPlace] = useState<Place | null>(null);
  const [date, setDate] = useState('');
  const [res, setRes] = useState<CrescentVisibilityResult | null>(null);
  const [err, setErr] = useState(false);
  const tz = useMecca ? 'Asia/Riyadh' : place?.timeZone ?? 'UTC';

  useEffect(() => setDate(todayIso('Asia/Riyadh')), []);

  function compute() {
    setErr(false);
    try {
      const [y, m, day] = date.split('-').map(Number);
      const when = new Date(Date.UTC(y, m - 1, day, 12));
      if (useMecca) setRes(calculateKaabaCrescentVisibility(when, locale));
      else if (place) setRes(calculateCrescentVisibility(place.lat, place.lon, when, locale));
      else setRes(null);
    } catch {
      setRes(null);
      setErr(true);
    }
  }

  const ready = useMecca || !!place;
  const fmt = (x: number, digits = 1) => num(x.toFixed(digits), locale);
  const clock = (x: Date | null) => (x ? <span className="ltr">{formatClock(x, tz, locale)}</span> : t.none);

  return (
    <div>
      <UmmAlQuraSection locale={locale} />
      <hr className="uaq-sep" />
      <div className="form">
        <label>
          {t.mecca} / {t.custom}
          <select value={useMecca ? 'mecca' : 'custom'} onChange={(e) => { setUseMecca(e.target.value === 'mecca'); setRes(null); }}>
            <option value="mecca">{t.mecca}</option>
            <option value="custom">{t.custom}</option>
          </select>
        </label>
        <label>
          {t.date}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <div>
          <button className="btn btn-accent btn-ghost-cream-dark" type="button" onClick={compute} disabled={!ready || !date}>{t.compute}</button>
        </div>
      </div>

      {!useMecca && (
        <div style={{ marginTop: 16 }}>
          <PlacePicker
            lang={locale}
            onPick={(p) => { setPlace(p); setRes(null); }}
            labels={{ city: t.city, placeholder: d.prayer.cityPlaceholder, search: d.prayer.search, myLocation: d.prayer.myLocation, locating: d.prayer.locating, geoDenied: d.prayer.geoDenied, searching: d.prayer.searching, noResult: d.prayer.noResult }}
          />
          {place && <p className="small muted">{place.name}</p>}
        </div>
      )}

      {err && <p role="alert">{d.common.error}</p>}

      {res && (
        <div className="card gold" style={{ marginTop: 24 }}>
          <p className={`verdict ${res.isVisible ? 'ok' : 'no'}`}>{res.isVisible ? t.verdictVisible : t.verdictNot}</p>
          <p className="muted">{res.statusText}</p>
          <dl className="kv">
            <dt>{t.altitude}</dt><dd><span className="ltr">{fmt(res.rawAltitude)}°</span></dd>
            <dt>{t.elongation}</dt><dd><span className="ltr">{fmt(res.rawElongation)}°</span></dd>
            <dt>{t.lag}</dt><dd><span className="ltr">{fmt(res.rawLagMinutes, 0)} {t.min}</span></dd>
            <dt>{t.age}</dt><dd><span className="ltr">{fmt(res.ageHours)} {t.hours}</span></dd>
            <dt>{t.sunset}</dt><dd>{clock(res.sunsetDate)}</dd>
            <dt>{t.moonset}</dt><dd>{clock(res.moonsetDate)}</dd>
            <dt>{t.conjunction}</dt><dd>{clock(res.conjunctionDate)}</dd>
            <dt>{t.criterion}</dt><dd>{res.criterionText}</dd>
          </dl>
        </div>
      )}
      <p className="small muted" style={{ marginTop: 16 }}>{t.note}</p>
    </div>
  );
}
