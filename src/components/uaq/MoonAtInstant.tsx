'use client';
import { useMemo } from 'react';
import * as Astronomy from 'astronomy-engine';
import type { Locale } from '@/i18n/config';
import { toArabicDigits } from '@/shared/i18n/translations';
import { getMoonView } from '@/shared/moonDisplay';
import { moonLitPath } from '@/shared/skyBodies';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';

const AU_KM = 149597870.7;

const L = {
  fr: {
    title: 'Lune à cet instant', illum: 'Éclairée', phase: 'Phase', age: 'Âge', elong: 'Élongation', topo: 'vue du sol', alt: 'Hauteur', az: 'Azimut', dist: 'Distance',
    h: 'h', d: 'j', km: 'km', waxing: 'croissante', waning: 'décroissante',
    names: ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Gibbeuse croissante', 'Pleine lune', 'Gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'],
    below: 'sous l’horizon', above: 'au-dessus de l’horizon',
  },
  en: {
    title: 'Moon at this instant', illum: 'Illuminated', phase: 'Phase', age: 'Age', elong: 'Elongation', topo: 'topocentric', alt: 'Altitude', az: 'Azimuth', dist: 'Distance',
    h: 'h', d: 'd', km: 'km', waxing: 'waxing', waning: 'waning',
    names: ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'],
    below: 'below the horizon', above: 'above the horizon',
  },
  ar: {
    title: 'القمر في هذه اللحظة', illum: 'المضاء', phase: 'الطور', age: 'العمر', elong: 'الاستطالة', topo: 'من موقع الراصد', alt: 'الارتفاع', az: 'السمت', dist: 'المسافة',
    h: 'س', d: 'يوم', km: 'كم', waxing: 'متزايد', waning: 'متناقص',
    names: ['المحاق', 'هلال متزايد', 'التربيع الأول', 'أحدب متزايد', 'البدر', 'أحدب متناقص', 'التربيع الأخير', 'هلال متناقص'],
    below: 'تحت الأفق', above: 'فوق الأفق',
  },
} as const;

/** Nom de la phase d'après l'angle de phase (0° = nouvelle lune). */
function phaseIndex(deg: number): number {
  if (deg < 6.5 || deg >= 353.5) return 0;
  if (deg < 83.5) return 1;
  if (deg < 96.5) return 2;
  if (deg < 173.5) return 3;
  if (deg < 186.5) return 4;
  if (deg < 263.5) return 5;
  if (deg < 276.5) return 6;
  return 7;
}

/** Heures écoulées depuis la dernière nouvelle lune (conjonction) avant `date`. */
function moonAgeHours(date: Date): number {
  let t = Astronomy.SearchMoonPhase(0, new Date(date.getTime() - 35 * 86400000), 40);
  for (let i = 0; i < 3 && t; i++) {
    const next = Astronomy.SearchMoonPhase(0, new Date(t.date.getTime() + 86400000), 40);
    if (!next || next.date.getTime() > date.getTime()) break;
    t = next;
  }
  return t ? (date.getTime() - t.date.getTime()) / 3600000 : NaN;
}

/** Données de la Lune à La Mecque pour un instant précis (celui choisi dans l'examen du 29ᵉ jour). */
export default function MoonAtInstant({ locale, date }: { locale: Locale; date: Date }) {
  const t = L[locale];
  const rtl = locale === 'ar';
  const dg = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));

  const m = useMemo(() => {
    const obs = new Astronomy.Observer(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, KAABA_COORDINATES.elevation);
    const eq = Astronomy.Equator(Astronomy.Body.Moon, date, obs, true, true);
    const hor = Astronomy.Horizon(date, obs, eq.ra, eq.dec, 'normal');
    const sunEq = Astronomy.Equator(Astronomy.Body.Sun, date, obs, true, true);
    const view = getMoonView(date, KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude);
    return {
      alt: hor.altitude,
      az: hor.azimuth,
      distKm: eq.dist * AU_KM,
      fraction: view.fraction,
      phaseDeg: view.moonPhaseDeg,
      waxing: view.isWaxing,
      rotation: view.limbClockAngleDeg,
      // Vue du sol (topocentrique), comme le calculateur : la parallaxe lunaire (~0,9°) change l'écart d'environ 0,3°.
      elongation: Astronomy.AngleBetween(sunEq.vec, eq.vec),
      ageH: moonAgeHours(date),
    };
  }, [date]);

  const pct = m.fraction * 100;
  const pctStr = pct < 10 ? pct.toFixed(2) : pct.toFixed(1);
  const age = Number.isFinite(m.ageH) ? (m.ageH < 48 ? `${m.ageH.toFixed(1)} ${t.h}` : `${(m.ageH / 24).toFixed(1)} ${t.d}`) : '—';
  const sign = m.alt >= 0 ? '+' : '−';
  const R = 30;
  const lit = moonLitPath(0, 0, R, m.fraction);
  const name = t.names[phaseIndex(m.phaseDeg)];
  const fmt = new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-latn' : locale === 'en' ? 'en-US' : 'fr-FR');

  const rows: [string, string, string?][] = [
    [t.phase, `${name}`, m.fraction > 0.02 && m.fraction < 0.98 ? (m.waxing ? t.waxing : t.waning) : undefined],
    [t.age, age],
    [t.elong, `${dg(m.elongation.toFixed(1))}°`, t.topo],
    [t.alt, `${sign}${dg(Math.abs(m.alt).toFixed(2))}°`, m.alt >= 0 ? t.above : t.below],
    [t.az, `${dg(m.az.toFixed(1))}°`],
    [t.dist, `${dg(fmt.format(Math.round(m.distKm)))} ${t.km}`],
  ];

  return (
    <div className="uaq-card uaq-moon" aria-label={t.title}>
      <div className="uaq-moon-head">
        <svg width="64" height="64" viewBox="-36 -36 72 72" aria-hidden="true" className="uaq-moon-disc">
          <circle r={R} fill="#1b2533" stroke="rgba(148,163,184,.45)" strokeWidth="1" />
          {lit && <path d={lit} fill="#f5ecd0" transform={`rotate(${m.rotation})`} />}
        </svg>
        <div>
          <div className="uaq-moon-title">{t.title}</div>
          <div className="uaq-moon-pct ltr">{dg(pctStr)}%</div>
          <div className="uaq-muted uaq-small">{t.illum}</div>
        </div>
      </div>
      <div className="uaq-moon-grid">
        {rows.map(([label, value, note]) => (
          <div key={label} className="uaq-moon-row">
            <span className="uaq-muted">{label}</span>
            <b>{value}</b>
            {note && <span className="uaq-muted uaq-tiny">{note}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
