'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { computeDayTimes } from '@/lib/dynamicBannerWeb';
import { POPULAR_CITIES, type CityPreset, type SupportedLocale } from '@/components/DynamicSkyBanner';
import { LottieIcon, type AstroLottieName } from '@/components/LottieIcon';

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
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtTime(d: Date | null, locale: SupportedLocale, na: string): string {
  if (!d) return na;
  return d.toLocaleTimeString(
    locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr',
    { hour: '2-digit', minute: '2-digit' },
  );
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
function AstroSection({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="sky-times-section">
      <div className="sky-times-section-header">
        <span className="sky-times-section-icon">{icon}</span>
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
}

export default function SkyTimesPanel({ locale }: SkyTimesPanelProps) {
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

  const times = useMemo(() => {
    if (!mounted) return null;
    try { return computeDayTimes(now, city.lat, city.lon); }
    catch { return null; }
  }, [mounted, now, city]);

  const dateLabel = useMemo(() => {
    if (!mounted) return t.today;
    return now.toLocaleDateString(
      locale === 'ar' ? 'ar-SA' : locale === 'en' ? 'en-GB' : 'fr-FR',
      { weekday: 'long', day: 'numeric', month: 'long' },
    );
  }, [mounted, now, locale, t.today]);

  const cityName =
    locale === 'ar' ? city.nameAr : locale === 'en' ? city.nameEn : city.nameFr;

  const fmt = (d: Date | null) => fmtTime(d, locale, t.na);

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

  return (
    <section className="sky-times-panel" dir={isRTL ? 'rtl' : 'ltr'} suppressHydrationWarning>

      {/* En-tête */}
      <div className="sky-times-header">
        <div>
          <h2 className="sky-times-title">{t.title}</h2>
          <p className="sky-times-date" suppressHydrationWarning>{dateLabel}</p>
        </div>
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
            {city.lat >= 0 ? `${city.lat.toFixed(1)}°N` : `${(-city.lat).toFixed(1)}°S`},{' '}
            {city.lon >= 0 ? `${city.lon.toFixed(1)}°E` : `${(-city.lon).toFixed(1)}°W`}
          </span>
        </div>
      </div>

      {/* Corps */}
      {!mounted ? (
        <p className="sky-times-loading">{t.loading}</p>
      ) : (
        <div className="sky-times-body" suppressHydrationWarning>

          {/* ☀️ Soleil */}
          <AstroSection icon="☀️" title={t.sunSection}>
            <MainCards cards={sunCards} isDark={isDark} />
            <TwilightTable rows={twilightRows} t={t} />
            {times && (
              <DayLengthBadge
                label={t.dayLength}
                value={fmtDayLength(times.dayLengthMin, t)}
              />
            )}
          </AstroSection>

          {/* 🌙 Lune */}
          <AstroSection icon="🌙" title={t.moonSection}>
            <MainCards cards={moonCards} isDark={isDark} />
          </AstroSection>

        </div>
      )}

      <p className="sky-times-note" suppressHydrationWarning>{cityName}</p>
    </section>
  );
}
