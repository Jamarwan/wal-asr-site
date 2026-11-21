'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { calculateEphemeris } from '@/shared/ephemeris';
import { getMoonAstronomicalData } from '@/shared/astronomyMetrics';
import { utcOffsetSecondsAt } from '@/shared/timeZoneUtils';
import { POPULAR_CITIES, type CityPreset, type SupportedLocale } from '@/components/DynamicSkyBanner';
import { LottieIcon, type AstroLottieName } from '@/components/LottieIcon';
import { getMoonView, type MoonView } from '@/shared/moonDisplay';
import { num } from '@/i18n/config';

// ─── i18n ────────────────────────────────────────────────────────────────────

interface SkyTimesTrans {
  title: string;
  today: string;
  sunSection: string;
  moonSection: string;
  sunRise: string;
  sunSet: string;
  solarNoon: string;
  twilights: string;
  civil: string;
  nautical: string;
  astronomical: string;
  moonRise: string;
  moonSet: string;
  moonTransit: string;
  dayLength: string;
  h: string;
  min: string;
  place: string;
  na: string;
  loading: string;
  dawn: string;
  dusk: string;
  phases: {
    new: string;
    waxingCrescent: string;
    firstQuarter: string;
    waxingGibbous: string;
    full: string;
    waningGibbous: string;
    lastQuarter: string;
    waningCrescent: string;
  };
  waxing: string;
  waning: string;
}

const I18N: Record<SupportedLocale, SkyTimesTrans> = {
  fr: {
    title: 'Éphémérides du jour',
    today: "Aujourd'hui",
    sunSection: 'Soleil',
    moonSection: 'Lune',
    sunRise: 'Lever',
    sunSet: 'Coucher',
    solarNoon: 'Zénith',
    twilights: 'CRÉPUSCULES',
    civil: 'Civil',
    nautical: 'Nautique',
    astronomical: 'Astronomique',
    dawn: 'Aube',
    dusk: 'Crépuscule',
    moonRise: 'Lever',
    moonSet: 'Coucher',
    moonTransit: 'Zénith',
    dayLength: 'Durée du jour',
    h: 'h',
    min: 'min',
    place: 'Lieu :',
    na: '--:--',
    loading: 'Calcul…',
    phases: {
      new: 'Nouvelle Lune',
      waxingCrescent: 'Premier croissant',
      firstQuarter: 'Premier quartier',
      waxingGibbous: 'Gibbeuse croissante',
      full: 'Pleine Lune',
      waningGibbous: 'Gibbeuse décroissante',
      lastQuarter: 'Dernier quartier',
      waningCrescent: 'Dernier croissant',
    },
    waxing: 'croissante',
    waning: 'décroissante',
  },
  en: {
    title: 'Daily Ephemeris',
    today: 'Today',
    sunSection: 'Sun',
    moonSection: 'Moon',
    sunRise: 'Sunrise',
    sunSet: 'Sunset',
    solarNoon: 'Noon',
    twilights: 'TWILIGHTS',
    civil: 'Civil',
    nautical: 'Nautical',
    astronomical: 'Astronomical',
    dawn: 'Dawn',
    dusk: 'Dusk',
    moonRise: 'Moonrise',
    moonSet: 'Moonset',
    moonTransit: 'Transit',
    dayLength: 'Day length',
    h: 'h',
    min: 'min',
    place: 'Location:',
    na: '--:--',
    loading: 'Computing…',
    phases: {
      new: 'New Moon',
      waxingCrescent: 'Waxing Crescent',
      firstQuarter: 'First Quarter',
      waxingGibbous: 'Waxing Gibbous',
      full: 'Full Moon',
      waningGibbous: 'Waning Gibbous',
      lastQuarter: 'Last Quarter',
      waningCrescent: 'Waning Crescent',
    },
    waxing: 'waxing',
    waning: 'waning',
  },
  ar: {
    title: 'مواقيت الفلك',
    today: 'اليوم',
    sunSection: 'الشمس',
    moonSection: 'القمر',
    sunRise: 'شروق',
    sunSet: 'غروب',
    solarNoon: 'الظهر',
    twilights: 'الشفق والفجر',
    civil: 'مدني',
    nautical: 'بحري',
    astronomical: 'فلكي',
    dawn: 'فجر',
    dusk: 'شفق',
    moonRise: 'شروق',
    moonSet: 'غروب',
    moonTransit: 'ذروة',
    dayLength: 'طول النهار',
    h: 'س',
    min: 'د',
    place: 'الموقع:',
    na: '--:--',
    loading: 'جارٍ الحساب…',
    phases: {
      new: 'محاق',
      waxingCrescent: 'هلال متزايد',
      firstQuarter: 'تربيع أول',
      waxingGibbous: 'أحدب متزايد',
      full: 'بدر',
      waningGibbous: 'أحدب متناقص',
      lastQuarter: 'تربيع ثاني',
      waningCrescent: 'هلال متناقص',
    },
    waxing: 'متزايد',
    waning: 'متناقص',
  },
};

function getMoonPhaseKey(fraction: number, waxing: boolean): keyof SkyTimesTrans['phases'] {
  if (fraction < 0.02) return 'new';
  if (fraction > 0.98) return 'full';
  if (fraction >= 0.45 && fraction <= 0.55) return waxing ? 'firstQuarter' : 'lastQuarter';
  if (fraction < 0.5) return waxing ? 'waxingCrescent' : 'waningCrescent';
  return waxing ? 'waxingGibbous' : 'waningGibbous';
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Les heures arrivent déjà formatées « HH:MM » dans le fuseau du lieu (moteur de l'application). */
function fmtTime(v: string | null, locale: SupportedLocale, na: string): string {
  if (!v || v.includes('-')) return na;
  return locale === 'ar' ? num(v, 'ar') : v;
}

function fmtDayLength(min: number, t: SkyTimesTrans): string {
  if (min <= 0) return t.na;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}${t.h} ${m.toString().padStart(2, '0')}${t.min}`;
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface AstroCard {
  id: string;
  lottie: AstroLottieName;
  label: string;
  value: string;
  highlight?: boolean;
}

interface TwilightRow {
  label: string;
  angle: string;
  dawn: string;
  dusk: string;
}

// ─── Composants ───────────────────────────────────────────────────────────────

/** 3 cartes principales Lottie (Lever / Zénith / Coucher) */
function MainCards({ cards, isDark }: { cards: AstroCard[]; isDark: boolean }) {
  return (
    <div className="sky-times-grid sky-times-grid--main">
      {cards.map((card) => (
        <div key={card.id} className="sky-times-card sky-times-card--highlight">
          <LottieIcon name={card.lottie} isDark={isDark} size={48} loop />
          <div className="sky-times-card-info">
            <span className="sky-times-card-label">{card.label}</span>
            <span className="sky-times-card-value" suppressHydrationWarning>{card.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Tableau de crépuscules groupés par paires (aube | crépuscule) — identique à l'app */
function TwilightTable({ rows, t }: { rows: TwilightRow[]; t: SkyTimesTrans }) {
  return (
    <div className="sky-times-twilight">
      <div className="sky-times-twilight-header">
        <span className="sky-times-twilight-title">{t.twilights}</span>
        <span className="sky-times-twilight-col">{t.dawn}</span>
        <span className="sky-times-twilight-col">{t.dusk}</span>
      </div>
      {rows.map((row) => (
        <div key={row.label} className="sky-times-twilight-row">
          <span className="sky-times-twilight-label">
            {row.label}
            <span className="sky-times-card-sub">{row.angle}</span>
          </span>
          <span className="sky-times-twilight-val" suppressHydrationWarning>{row.dawn}</span>
          <span className="sky-times-twilight-val" suppressHydrationWarning>{row.dusk}</span>
        </div>
      ))}
    </div>
  );
}

/** Durée du jour — badge sous le tableau */
function DayLengthBadge({ value, label }: { value: string; label: string }) {
  return (
    <div className="sky-times-daylength">
      <span className="sky-times-daylength-label">{label}</span>
      <span className="sky-times-daylength-value" suppressHydrationWarning>{value}</span>
    </div>
  );
}

/** Section (Soleil ou Lune) avec titre */
function AstroSection({ icon, title, children }: { icon?: string; title: string; children: React.ReactNode }) {
  return (
    <div className="sky-times-section">
      <div className="sky-times-section-header">
        {icon && <span className="sky-times-section-icon">{icon}</span>}
        <span className="sky-times-section-title">{title}</span>
        <span className="sky-times-section-line" aria-hidden />
      </div>
      {children}
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────

interface SkyTimesPanelProps {
  locale: SupportedLocale;
  lat?: number;
  lon?: number;
  cityName?: string;
  hideHeader?: boolean;
  hideCitySelector?: boolean;
  hideDate?: boolean;
  /** Fuseau IANA du lieu ; sans lui, celui du navigateur. */
  timeZone?: string;
}

export default function SkyTimesPanel({
  locale,
  lat,
  lon,
  cityName: propCityName,
  hideHeader = false,
  hideCitySelector = false,
  hideDate = false,
  timeZone,
}: SkyTimesPanelProps) {
  const t = I18N[locale];
  const isRTL = locale === 'ar';
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date(2026, 0, 1, 12, 0, 0));
  const [city, setCity] = useState<CityPreset>(POPULAR_CITIES[0]);
  const isDark =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const effectiveLat = lat !== undefined ? lat : city.lat;
  const effectiveLon = lon !== undefined ? lon : city.lon;

  // Mêmes calculs que l'application (calculateEphemeris / getMoonAstronomicalData), dans le fuseau du lieu.
  const times = useMemo(() => {
    if (!mounted) return null;
    try {
      const tz = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
      const offMin = utcOffsetSecondsAt(tz, now.getTime(), -now.getTimezoneOffset() * 60) / 60;
      const e = calculateEphemeris(effectiveLat, effectiveLon, now, undefined, offMin, locale, tz);
      const m = getMoonAstronomicalData(effectiveLat, effectiveLon, now, offMin);
      return {
        sunRise: e.sunriseTime, sunSet: e.sunsetTime, solarNoon: e.solarNoonTime,
        civilDawn: e.civilDawn, civilDusk: e.civilDusk,
        nauticalDawn: e.nauticalDawn, nauticalDusk: e.nauticalDusk,
        astronomicalDawn: e.astronomicalDawn, astronomicalDusk: e.astronomicalDusk,
        moonRise: e.moonriseTime, moonSet: e.moonsetTime, moonTransit: m.transitStr,
        dayLengthMin: e.dayLengthMinutes ?? 0,
      };
    } catch { return null; }
  }, [mounted, now, effectiveLat, effectiveLon, timeZone, locale]);

  const moonView = useMemo(() => {
    if (!mounted) return null;
    try { return getMoonView(now, effectiveLat, effectiveLon); }
    catch { return null; }
  }, [mounted, now, effectiveLat, effectiveLon]);

  const dateLabel = useMemo(() => {
    if (!mounted) return t.today;
    return now.toLocaleDateString(
      locale === 'ar' ? 'ar-SA' : locale === 'en' ? 'en-GB' : 'fr-FR',
      { weekday: 'long', day: 'numeric', month: 'long' },
    );
  }, [mounted, now, locale, t.today]);

  const cityName =
    propCityName ??
    (locale === 'ar' ? city.nameAr : locale === 'en' ? city.nameEn : city.nameFr);

  const fmt = (d: string | null) => fmtTime(d, locale, t.na);

  // ── ☀️ 3 cartes principales Soleil ──────────────────────────────────────
  const sunCards: AstroCard[] = times ? [
    { id: 'sunrise', lottie: 'sunrise',   label: t.sunRise,   value: fmt(times.sunRise),   highlight: true },
    { id: 'noon',    lottie: 'clear-day', label: t.solarNoon, value: fmt(times.solarNoon), highlight: true },
    { id: 'sunset',  lottie: 'sunset',    label: t.sunSet,    value: fmt(times.sunSet),    highlight: true },
  ] : [];

  // ── Tableau de crépuscules : civil / nautique / astronomique ─────────────
  const twilightRows: TwilightRow[] = times ? [
    { label: t.civil,        angle: ' (−6°)',  dawn: fmt(times.civilDawn),        dusk: fmt(times.civilDusk) },
    { label: t.nautical,     angle: ' (−12°)', dawn: fmt(times.nauticalDawn),     dusk: fmt(times.nauticalDusk) },
    { label: t.astronomical, angle: ' (−18°)', dawn: fmt(times.astronomicalDawn), dusk: fmt(times.astronomicalDusk) },
  ] : [];

  // ── 🌙 3 cartes Lune : Lever / Zénith / Coucher ──────────────────────────
  const moonCards: AstroCard[] = times ? [
    { id: 'moonrise',    lottie: 'moonrise',    label: t.moonRise,    value: fmt(times.moonRise),    highlight: true },
    { id: 'moontransit', lottie: 'clear-night', label: t.moonTransit, value: fmt(times.moonTransit), highlight: true },
    { id: 'moonset',     lottie: 'moonset',     label: t.moonSet,     value: fmt(times.moonSet),     highlight: true },
  ] : [];

  const moonPhaseKey = moonView ? getMoonPhaseKey(moonView.fraction, moonView.isWaxing) : 'new';
  const moonPhaseName = t.phases[moonPhaseKey];

  return (
    <section className="sky-times-panel" dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning>

      {/* En-tête */}
      {!hideHeader && (
        <div className="sky-times-header">
          <div>
            <h2 className="sky-times-title">{t.title}</h2>
            {!hideDate && <p className="sky-times-date" suppressHydrationWarning>{dateLabel}</p>}
          </div>
          {!hideCitySelector && (
            <div className="sky-times-city-selector">
              <label className="sky-times-city-label" htmlFor="sky-times-city">{t.place}</label>
              <select
                id="sky-times-city"
                className="sky-times-select"
                value={city.nameFr}
                onChange={(e) => {
                  const found = POPULAR_CITIES.find((c) => c.nameFr === e.target.value);
                  if (found) setCity(found);
                }}
              >
                {POPULAR_CITIES.map((c) => {
                  const name = locale === 'ar' ? c.nameAr : locale === 'en' ? c.nameEn : c.nameFr;
                  return <option key={c.nameFr} value={c.nameFr}>{name}</option>;
                })}
              </select>
              <span className="sky-times-coords" suppressHydrationWarning>
                {effectiveLat >= 0 ? `${effectiveLat.toFixed(1)}°N` : `${(-effectiveLat).toFixed(1)}°S`},{' '}
                {effectiveLon >= 0 ? `${effectiveLon.toFixed(1)}°E` : `${(-effectiveLon).toFixed(1)}°W`}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Corps */}
      {!mounted ? (
        <p className="sky-times-loading">{t.loading}</p>
      ) : (
        <div className="sky-times-body" suppressHydrationWarning>

          {/* Soleil */}
          <AstroSection title={t.sunSection}>
            <MainCards cards={sunCards} isDark={isDark} />
            <TwilightTable rows={twilightRows} t={t} />
            {times && (
              <DayLengthBadge
                label={t.dayLength}
                value={fmtDayLength(times.dayLengthMin, t)}
              />
            )}
          </AstroSection>

          {/* Lune */}
          <AstroSection title={t.moonSection}>
            <div className="sky-times-grid sky-times-grid--main">
              {moonCards.map((card) => (
                <div key={card.id} className="sky-times-card sky-times-card--highlight">
                  <LottieIcon name={card.lottie} isDark={isDark} size={48} loop />
                  <div className="sky-times-card-info">
                    <span className="sky-times-card-label">{card.label}</span>
                    <span className="sky-times-card-value" suppressHydrationWarning>{card.value}</span>
                  </div>
                </div>
              ))}
              {moonView && (
                <div key="moonphase" className="sky-times-card sky-times-card--highlight">
                  <div style={{ width: 48, height: 48, borderRadius: '50%', overflow: 'hidden', flexShrink: 0, background: '#000', boxShadow: '0 0 10px rgba(255,255,255,0.15)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/moon/moon.${String(moonView.frameNumber).padStart(4, '0')}.jpg`}
                      alt={moonPhaseName}
                      width={48}
                      height={48}
                      style={{
                        transform: `rotate(${moonView.rotationDeg}deg)`,
                        display: 'block',
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                  </div>
                  <div className="sky-times-card-info">
                    <span className="sky-times-card-label">{moonPhaseName}</span>
                    <span className="sky-times-card-value" suppressHydrationWarning>
                      {num(Math.round(moonView.fraction * 100), locale)}%
                      <span className="sky-times-card-sub" style={{ marginInlineStart: 6, fontWeight: 500 }}>
                        {moonView.isWaxing ? t.waxing : t.waning}
                      </span>
                    </span>
                  </div>
                </div>
              )}
            </div>
          </AstroSection>

        </div>
      )}

      {!hideHeader && !hideCitySelector && <p className="sky-times-note" suppressHydrationWarning>{cityName}</p>}
    </section>
  );
}
