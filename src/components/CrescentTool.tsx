'use client';
import { useEffect, useRef, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { calculateCrescentVisibility, calculateKaabaCrescentVisibility, type CrescentVisibilityResult } from '@shared/crescentVisibility';
import { todayIso, formatClock } from '@/lib/prayer';
import UmmAlQuraSection from './uaq/UmmAlQuraSection';
import NakedEyeVisibility from './uaq/NakedEyeVisibility';
import CrescentSkyView from './uaq/CrescentSkyView';
import PerspectiveInfo from './uaq/PerspectiveInfo';
import KaabaReference from './uaq/KaabaReference';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';
import PlacePicker, { fetchElevation, type Place } from './PlacePicker';
import { CALCULATOR_TXT } from '@/i18n/uaq';
import { localizePlaceName } from '@/lib/placeName';


export default function CrescentTool({ locale, d }: { locale: Locale; d: Dict }) {
  const t = d.crescent;
  const [useMecca, setUseMecca] = useState(true);
  const [place, setPlace] = useState<Place | null>(null);
  const [date, setDate] = useState('');
  const [res, setRes] = useState<CrescentVisibilityResult | null>(null);
  const [used, setUsed] = useState<{ lat: number; lon: number; elev: number; when: Date; tz: string } | null>(null);
  const [err, setErr] = useState(false);
  // Vrai dès que l'internaute agit lui-même : la position automatique n'écrase alors plus son choix.
  const touched = useRef(false);
  const tz = useMecca ? 'Asia/Riyadh' : place?.timeZone ?? 'UTC';

  useEffect(() => setDate(todayIso('Asia/Riyadh')), []);

  function run(mecca: boolean, pl: Place | null, dt: string) {
    setErr(false);
    try {
      const [y, m, day] = dt.split('-').map(Number);
      const when = new Date(Date.UTC(y, m - 1, day, 12));
      if (mecca) {
        setRes(calculateKaabaCrescentVisibility(when, locale));
        setUsed({ lat: KAABA_COORDINATES.latitude, lon: KAABA_COORDINATES.longitude, elev: KAABA_COORDINATES.elevation, when, tz: 'Asia/Riyadh' });
      } else if (pl) {
        setRes(calculateCrescentVisibility(pl.lat, pl.lon, when, locale, undefined, pl.elevation ?? 0));
        setUsed({ lat: pl.lat, lon: pl.lon, elev: pl.elevation ?? 0, when, tz: pl.timeZone ?? 'UTC' });
      } else setRes(null);
    } catch {
      setRes(null);
      setErr(true);
    }
  }
  const compute = () => { touched.current = true; run(useMecca, place, date); };

  /** Complète le lieu avec son altitude réelle (GPS, sinon modèle numérique de terrain). */
  async function withElevation(p: Place): Promise<Place> {
    if (typeof p.elevation === 'number') return p;
    const e = await fetchElevation(p.lat, p.lon);
    return e === null ? p : { ...p, elevation: e };
  }

  // Par défaut : position de l'internaute (si autorisée). Sinon on reste sur La Mecque.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;
    let cancelled = false;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (cancelled || touched.current) return;
        const tzUser = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
        const gps = pos.coords.altitude;
        const pl: Place = { name: d.prayer.myLocation, lat: pos.coords.latitude, lon: pos.coords.longitude, timeZone: tzUser, elevation: typeof gps === 'number' && Number.isFinite(gps) ? gps : undefined };
        const dt = todayIso(tzUser);
        setUseMecca(false);
        setDate(dt);
        void withElevation(pl).then((full) => { if (cancelled || touched.current) return; setPlace(full); run(false, full, dt); });
      },
      () => { /* refus ou indisponible : La Mecque reste le choix par défaut */ },
      { timeout: 10000, maximumAge: 600000 },
    );
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ready = useMecca || !!place;
  const fmt = (x: number, digits = 1) => num(x.toFixed(digits), locale);
  const clock = (x: Date | null) => (x ? <span className="ltr">{formatClock(x, tz, locale)}</span> : t.none);

  return (
    <div>
      <UmmAlQuraSection locale={locale} />
      <hr className="uaq-sep" />
      <h2 className="uaq-h">{CALCULATOR_TXT[locale].h}</h2>
      <p className="uaq-muted uaq-small" style={{ margin: '4px 0 0' }}>{CALCULATOR_TXT[locale].s}</p>
      <div className="form">
        <label>
          {CALCULATOR_TXT[locale].place}
          <select value={useMecca ? 'mecca' : 'custom'} onChange={(e) => { touched.current = true; setUseMecca(e.target.value === 'mecca'); setRes(null); }}>
            <option value="mecca">{t.mecca}</option>
            <option value="custom">{CALCULATOR_TXT[locale].custom}</option>
          </select>
        </label>
        <label>
          {t.date}
          <input type="date" value={date} onChange={(e) => { touched.current = true; setDate(e.target.value); }} />
        </label>
        <div>
          <button className="btn btn-accent btn-ghost-cream-dark" type="button" onClick={compute} disabled={!ready || !date}>{t.compute}</button>
        </div>
      </div>

      {!useMecca && (
        <div style={{ marginTop: 16 }}>
          <PlacePicker
            lang={locale}
            onPick={(p) => { touched.current = true; setPlace(p); setRes(null); void withElevation(p).then((full) => setPlace((cur) => (cur === p ? full : cur))); }}
            labels={{ city: t.city, placeholder: d.prayer.cityPlaceholder, search: d.prayer.search, myLocation: d.prayer.myLocation, locating: d.prayer.locating, geoDenied: d.prayer.geoDenied, searching: d.prayer.searching, noResult: d.prayer.noResult }}
          />
          {place && <p className="small muted">{localizePlaceName(place.name, locale)}{typeof place.elevation === 'number' ? ` · ${CALCULATOR_TXT[locale].alt} ${num(Math.round(place.elevation), locale)} ${locale === 'ar' ? 'م' : 'm'}` : ''}</p>}
        </div>
      )}

      {err && <p role="alert">{d.common.error}</p>}

      {res && (
        <div className="card gold cres-2col" style={{ marginTop: 24 }}>
          <div>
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
          {used && <CrescentSkyView locale={locale} date={used.when} lat={used.lat} lon={used.lon} elevation={used.elev} />}
        </div>
      )}
      {res && used && (
        <div style={{ marginTop: 16 }}>
          <NakedEyeVisibility locale={locale} date={used.when} lat={used.lat} lon={used.lon} elevation={used.elev} tz={used.tz} />
        </div>
      )}
      <p className="small muted" style={{ marginTop: 16 }}>{t.note}</p>
      {/* .uaq : mêmes variables et styles d'accordéon que la section Oumm al-Qura */}
      <div className="uaq" style={{ marginTop: 16 }}>
        <PerspectiveInfo locale={locale} />
        <div style={{ marginTop: 16 }}><KaabaReference locale={locale} /></div>
      </div>
    </div>
  );
}
