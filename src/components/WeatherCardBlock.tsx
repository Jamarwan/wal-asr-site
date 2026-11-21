'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { WeatherLottieIcon } from '@/components/WeatherLottieIcon';
import type { SupportedLocale } from '@/components/DynamicSkyBanner';
import { calculateTides, type TidesData } from '@/shared/tidesService';
import { getTranslation, toArabicDigits } from '@/shared/i18n/translations';

interface WeatherData {
  tempC: number;
  feelsLikeC: number;
  description: string;
  conditionCode: number;
  humidity: number;
  windKph: number;
  windDirDeg: number;
  pressureHpa: number;
  visibilityM: number;
  cloudCoverPct: number;
  dewPointC: number;
  soilTemp0cmC?: number;
  precipitationProbabilityPct: number;
  precipitationMm: number;
  isDay: boolean;
  minTempC?: number;
  maxTempC?: number;
  timezone?: string;
  utcOffsetSeconds?: number;
}

interface WeatherCardBlockProps {
  lat: number;
  lon: number;
  locale: SupportedLocale;
  cityName?: string;
  timeZone?: string;
}

const I18N = {
  fr: {
    title: 'Météo',
    feelsLike: 'Ressenti',
    humidity: 'Humidité',
    wind: 'Vent',
    pressure: 'Pression',
    visibility: 'Visibilité',
    dewPoint: 'Point de rosée',
    soilTemp: 'Température du sol',
    soilSub: '0 cm (surface)',
    cloudCover: 'Nuages',
    rain: 'Pluie / Prob.',
    kmh: 'km/h',
    hPa: 'hPa',
    km: 'km',
    m: 'm',
    loading: 'Chargement de la météo…',
    error: 'Données météo indisponibles',
  },
  en: {
    title: 'Weather',
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    pressure: 'Pressure',
    visibility: 'Visibility',
    dewPoint: 'Dew point',
    soilTemp: 'Soil surface',
    soilSub: '0 cm (surface)',
    cloudCover: 'Clouds',
    rain: 'Rain prob.',
    kmh: 'km/h',
    hPa: 'hPa',
    km: 'km',
    m: 'm',
    loading: 'Loading weather…',
    error: 'Weather data unavailable',
  },
  ar: {
    title: 'الطقس',
    feelsLike: 'المحسوسة',
    humidity: 'الرطوبة',
    wind: 'الرياح',
    pressure: 'الضغط',
    visibility: 'الرؤية',
    dewPoint: 'نقطة الندى',
    soilTemp: 'حرارة سطح الأرض',
    soilSub: '٠ سم (السطح)',
    cloudCover: 'الغطاء السحابي',
    rain: 'احتمال المطر',
    kmh: 'كم/س',
    hPa: 'هPa',
    km: 'كم',
    m: 'م',
    loading: 'جارٍ التحميل…',
    error: 'بيانات الطقس غير متاحة',
  },
};

function WindIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      aria-hidden="true"
    >
      <path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" />
      <path d="M9.6 4.6A2 2 0 1 1 11 8H2" />
      <path d="M12.6 19.4A2 2 0 1 0 14 16H2" />
    </svg>
  );
}

function WavesIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
      <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
    </svg>
  );
}

function ChevronDownIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ChevronUpIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  );
}

function TrendingUpIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function TrendingDownIcon({ size = 12 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

function ArrowUpIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  );
}

function ArrowDownIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  );
}

function SparklesIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
    </svg>
  );
}

function InfoIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

function ThermometerIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
    </svg>
  );
}

function wmoToOwm(wmo: number, isDay: boolean, cc?: number): { code: number; desc: string } {
  const c = cc ?? -1;
  if (wmo === 0) {
    if (c >= 12 && c <= 28) return { code: 801, desc: isDay ? 'Peu nuageux' : 'Peu nuageux' };
    if (c > 28 && c <= 50) return { code: 802, desc: isDay ? 'Éclaircies' : 'Partiellement nuageux' };
    if (c > 50) return { code: 803, desc: 'Très nuageux' };
    return { code: 800, desc: isDay ? 'Ensoleillé' : 'Ciel dégagé' };
  }
  if (wmo === 1) return { code: 801, desc: 'Peu nuageux' };
  if (wmo === 2) return { code: 802, desc: isDay ? 'Éclaircies' : 'Partiellement nuageux' };
  if (wmo === 3) return { code: 804, desc: 'Couvert' };
  if (wmo === 45 || wmo === 48) return { code: 741, desc: 'Brouillard' };
  if (wmo >= 51 && wmo <= 55) return { code: 300, desc: 'Pluie fine' };
  if (wmo === 56 || wmo === 57) return { code: 511, desc: 'Pluie fine verglaçante' };
  if (wmo >= 61 && wmo <= 65) return { code: 500, desc: 'Pluie' };
  if (wmo === 66 || wmo === 67) return { code: 511, desc: 'Pluie verglaçante' };
  if ((wmo >= 71 && wmo <= 77) || wmo === 85 || wmo === 86) return { code: 600, desc: 'Neige' };
  if (wmo === 80 || wmo === 81) return { code: 521, desc: 'Averses' };
  if (wmo === 82) return { code: 502, desc: 'Forte pluie' };
  if (wmo >= 95) return { code: 200, desc: 'Orage' };
  return { code: 800, desc: isDay ? 'Ensoleillé' : 'Ciel dégagé' };
}

function getWindDir(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(deg / 45) % 8] ?? 'N';
}

function getDewPointComfort(dewC: number, locale: SupportedLocale): string {
  if (locale === 'ar') {
    if (dewC < 10) return 'جاف ومنعش';
    if (dewC <= 15) return 'مريح ومثالي';
    if (dewC <= 19) return 'رطوبة خفيفة';
    if (dewC <= 23) return 'رطب وثقيل';
    return 'خانق / استوائي';
  }
  if (locale === 'en') {
    if (dewC < 10) return 'Dry & fresh';
    if (dewC <= 15) return 'Ideal & pleasant';
    if (dewC <= 19) return 'Noticeable moisture';
    if (dewC <= 23) return 'Humid & heavy';
    return 'Oppressive / Tropical';
  }
  if (dewC < 10) return 'Sec et frais';
  if (dewC <= 15) return 'Idéal et agréable';
  if (dewC <= 19) return 'Légère moiteur';
  if (dewC <= 23) return 'Moite et lourd';
  return 'Étouffant / Tropical';
}

function getCloudCoverLabel(pct: number, locale: SupportedLocale): string {
  if (pct < 25) return locale === 'ar' ? 'صافٍ' : locale === 'en' ? 'Clear' : 'Dégagé';
  if (pct < 50) return locale === 'ar' ? 'قليل السحب' : locale === 'en' ? 'Partly cloudy' : 'Peu nuageux';
  if (pct < 80) return locale === 'ar' ? 'غائم جزئياً' : locale === 'en' ? 'Cloudy' : 'Nuageux';
  return locale === 'ar' ? 'ملبد' : locale === 'en' ? 'Overcast' : 'Couvert';
}

export default function WeatherCardBlock({ lat, lon, locale, cityName, timeZone }: WeatherCardBlockProps) {
  const t = I18N[locale];
  const appT = useMemo(() => getTranslation(locale), [locale]);
  const isRTL = locale === 'ar';

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(new Date());
  const [tidesExpanded, setTidesExpanded] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const tideCalculationDate = useMemo(() => {
    const ms = Math.floor(now.getTime() / 60000) * 60000;
    return new Date(ms);
  }, [now]);

  const tidesData: TidesData = useMemo(() => {
    const tz = timeZone ?? weather?.timezone;
    const fallbackOffset = weather?.utcOffsetSeconds ?? Math.round(lon / 15) * 3600;
    return calculateTides(lat, lon, tideCalculationDate, locale, tz, fallbackOffset);
  }, [lat, lon, tideCalculationDate, locale, timeZone, weather?.timezone, weather?.utcOffsetSeconds]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);

    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', lat.toFixed(4));
    url.searchParams.set('longitude', lon.toFixed(4));
    url.searchParams.set('current', [
      'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
      'weather_code', 'cloud_cover', 'wind_speed_10m', 'wind_direction_10m',
      'surface_pressure', 'visibility', 'is_day', 'dew_point_2m', 'precipitation',
      'soil_temperature_0cm',
    ].join(','));
    url.searchParams.set('daily', [
      'temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max',
    ].join(','));
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '1');
    url.searchParams.set('wind_speed_unit', 'kmh');

    fetch(url.toString())
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        const cur = data.current ?? {};
        const isDay = cur.is_day === 1;
        const cloudCover = cur.cloud_cover ?? -1;
        const { code, desc } = wmoToOwm(cur.weather_code ?? 0, isDay, cloudCover);
        const daily = data.daily ?? {};
        const precipProb = daily.precipitation_probability_max?.[0] !== undefined
          ? Math.round(daily.precipitation_probability_max[0])
          : 0;
        const precipMm = cur.precipitation !== undefined ? Number(cur.precipitation.toFixed(1)) : 0;
        const soilTemp = cur.soil_temperature_0cm !== undefined ? Math.round(cur.soil_temperature_0cm) : undefined;

        setWeather({
          tempC: Math.round(cur.temperature_2m ?? 0),
          feelsLikeC: Math.round(cur.apparent_temperature ?? cur.temperature_2m ?? 0),
          description: desc,
          conditionCode: code,
          humidity: Math.round(cur.relative_humidity_2m ?? 0),
          windKph: Math.round(cur.wind_speed_10m ?? 0),
          windDirDeg: Math.round(cur.wind_direction_10m ?? 0),
          pressureHpa: Math.round(cur.surface_pressure ?? 1013),
          visibilityM: Math.round(cur.visibility ?? 10000),
          cloudCoverPct: Math.round(cur.cloud_cover ?? 0),
          dewPointC: Math.round(cur.dew_point_2m ?? 0),
          soilTemp0cmC: soilTemp,
          precipitationProbabilityPct: precipProb,
          precipitationMm: precipMm,
          isDay,
          minTempC: daily.temperature_2m_min?.[0] !== undefined ? Math.round(daily.temperature_2m_min[0]) : undefined,
          maxTempC: daily.temperature_2m_max?.[0] !== undefined ? Math.round(daily.temperature_2m_max[0]) : undefined,
          timezone: data.timezone,
          utcOffsetSeconds: data.utc_offset_seconds,
        });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [lat, lon]);

  if (loading && !weather) {
    return (
      <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)' }}>
        {t.loading}
      </div>
    );
  }

  if (error && !weather) {
    return (
      <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--muted)' }}>
        ⚠ {t.error}
      </div>
    );
  }

  if (!weather) return null;

  const tideFillColor =
    tidesData.coefficient >= 80 ? '#F59E0B' : tidesData.coefficient >= 50 ? '#10B981' : '#38BDF8';

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* En-tête identique aux cartes précédentes */}
      <div className="sky-times-section-header" style={{ marginBottom: 16 }}>
        <h2 className="sky-times-title">{t.title}</h2>
        <span className="sky-times-section-line" aria-hidden />
      </div>

      {/* 1. Sous-carte HERO : météo actuelle */}
      <div className="weather-hero gold-border-card" style={{ margin: 0 }}>
        <div className="weather-hero-main">
          <div className="weather-hero-left">
            <div className="weather-hero-temp-row">
              <span className="weather-hero-temp">{weather.tempC}°</span>
              <div className="weather-hero-desc-wrap">
                <span className="weather-hero-desc">{weather.description}</span>
                <span className="weather-hero-feels">{t.feelsLike} {weather.feelsLikeC}°C</span>
                {weather.minTempC !== undefined && weather.maxTempC !== undefined && (
                  <span className="weather-hero-minmax">
                    ↓ {weather.minTempC}° / ↑ {weather.maxTempC}°
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="weather-hero-icon">
            <WeatherLottieIcon
              conditionCode={weather.conditionCode}
              isDay={weather.isDay}
              size={108}
            />
          </div>
        </div>

        <div className="weather-hero-divider" />

        {/* Mini-cartes : Point de rosée & Température du sol (0 cm) — Authentique Wal-Asr */}
        <div className="weather-hero-thermal-row">
          <div
            className="weather-hero-thermal-card"
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="weather-thermal-icon">💧</span>
              <span className="weather-thermal-title">{t.dewPoint}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="weather-thermal-val" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                {weather.dewPointC}°C
              </span>
              <span className="weather-thermal-sub" style={{ fontSize: '0.82rem', color: '#34d399', fontWeight: 600 }}>
                · {getDewPointComfort(weather.dewPointC, locale)}
              </span>
            </div>
          </div>
          <div
            className="weather-hero-thermal-card"
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '10px 14px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="weather-thermal-icon" style={{ color: '#EA580C' }}>
                <ThermometerIcon size={14} />
              </span>
              <span className="weather-thermal-title">{t.soilTemp}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="weather-thermal-val" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                {weather.soilTemp0cmC !== undefined ? `${weather.soilTemp0cmC}°C` : '—'}
              </span>
              <span className="weather-thermal-sub" style={{ fontSize: '0.82rem', color: '#cbd5e1', fontWeight: 500 }}>
                · {t.soilSub}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sous-cartes : Métriques rapides (Vent, Humidité, Pluie, Couverture nuageuse, Pression, Visibilité) */}
      <div className="weather-metrics" style={{ margin: 0 }}>
        {/* 1. Vent */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ color: 'var(--gold-warm, #cfae68)', display: 'inline-flex', alignItems: 'center' }}>
              <WindIcon size={14} />
            </span>
            <span className="metric-label">{t.wind}</span>
          </div>
          <span className="metric-value">{weather.windKph} {t.kmh}</span>
          <span className="metric-sub">{getWindDir(weather.windDirDeg)}</span>
        </div>

        {/* 2. Humidité */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>💧</span>
            <span className="metric-label">{t.humidity}</span>
          </div>
          <span className="metric-value">{weather.humidity}%</span>
          <span className="metric-sub">{getDewPointComfort(weather.dewPointC, locale)}</span>
        </div>

        {/* 3. Probabilité de pluie */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>🌧️</span>
            <span className="metric-label">{t.rain}</span>
          </div>
          <span className="metric-value">{weather.precipitationProbabilityPct}%</span>
          <span className="metric-sub">
            {weather.precipitationMm > 0
              ? `${weather.precipitationMm} mm/h`
              : weather.precipitationProbabilityPct > 20
              ? (locale === 'ar' ? 'احتمال هطول' : locale === 'en' ? 'Shower risk' : 'Risque d\'averse')
              : (locale === 'ar' ? 'لا أمطار' : locale === 'en' ? 'No rain' : 'Pas de pluie')}
          </span>
        </div>

        {/* 4. Couverture nuageuse */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>☁️</span>
            <span className="metric-label">{t.cloudCover}</span>
          </div>
          <span className="metric-value">{weather.cloudCoverPct}%</span>
          <span className="metric-sub">{getCloudCoverLabel(weather.cloudCoverPct, locale)}</span>
        </div>

        {/* 5. Pression */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>🌡️</span>
            <span className="metric-label">{t.pressure}</span>
          </div>
          <span className="metric-value">{weather.pressureHpa} {t.hPa}</span>
          <span className="metric-sub">
            {weather.pressureHpa > 1013
              ? (locale === 'ar' ? 'مرتفع' : locale === 'en' ? 'High' : 'Élevé')
              : (locale === 'ar' ? 'منخفض' : locale === 'en' ? 'Low' : 'Bas')}
          </span>
        </div>

        {/* 6. Visibilité */}
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>👁️</span>
            <span className="metric-label">{t.visibility}</span>
          </div>
          <span className="metric-value">
            {weather.visibilityM >= 1000
              ? `${(weather.visibilityM / 1000).toFixed(1)} ${t.km}`
              : `${weather.visibilityM} ${t.m}`}
          </span>
          <span className="metric-sub">
            {weather.visibilityM >= 10000
              ? (locale === 'ar' ? 'ممتازة' : locale === 'en' ? 'Excellent' : 'Excellente')
              : (locale === 'ar' ? 'متوسطة' : locale === 'en' ? 'Moderate' : 'Moyenne')}
          </span>
        </div>
      </div>

      {/* 3. Carte Marées (Identique à l'application mobile Wal-Asr) */}
      <div className="tides-container">
        <button
          type="button"
          className="tides-header-btn"
          onClick={() => setTidesExpanded(!tidesExpanded)}
          aria-expanded={tidesExpanded}
        >
          <div className="tides-header-left">
            <div className="tides-icon-circle">
              <WavesIcon size={18} />
            </div>
            <span className="tides-header-title">{appT.tidesTitle}</span>
            <span className="tides-header-meta">
              · {tidesData.stateLabel} · {appT.tidalCoefficient}{' '}
              <strong style={{ color: '#fbbf24', fontWeight: 800 }}>
                {isRTL ? toArabicDigits(tidesData.coefficient) : tidesData.coefficient}
              </strong>
            </span>
          </div>
          <span className={`tides-chevron${tidesExpanded ? '' : ' collapsed'}`}>
            {tidesExpanded ? <ChevronUpIcon size={18} /> : <ChevronDownIcon size={18} />}
          </span>
        </button>

        {tidesExpanded && (
          <div className="tides-body">
            {/* Ligne des badges d'état et coefficient */}
            <div className="tides-status-row">
              <div className="tides-badge-type">
                <span className="tides-dot" />
                <span>{tidesData.typeLabel}</span>
              </div>

              <div className={`tides-badge-state ${tidesData.state}`}>
                {tidesData.state === 'rising' ? (
                  <TrendingUpIcon size={12} />
                ) : (
                  <TrendingDownIcon size={12} />
                )}
                <span>{tidesData.stateLabel}</span>
              </div>

              <div className="tides-coef-box">
                <span>{appT.tidalCoefficient}</span>
                <span className="tides-coef-val">
                  {isRTL ? toArabicDigits(tidesData.coefficient) : tidesData.coefficient}
                </span>
                <span style={{ opacity: 0.6, fontSize: '0.78rem' }}>/120</span>
              </div>
            </div>

            {/* Jauge horizontale Falak */}
            <div className="tides-bar-track">
              <div
                className="tides-bar-fill"
                style={{
                  width: `${tidesData.fillPct}%`,
                  backgroundColor: tideFillColor,
                }}
              />
            </div>

            {/* Prochain événement */}
            {tidesData.nextEvent && (
              <div className="tides-next-banner">
                <div className={`tides-next-icon ${tidesData.nextEvent.type}`}>
                  {tidesData.nextEvent.type === 'high' ? (
                    <ArrowUpIcon size={15} />
                  ) : (
                    <ArrowDownIcon size={15} />
                  )}
                </div>
                <div className="tides-next-info">
                  <span className="tides-next-title">
                    {tidesData.nextEvent.typeLabel} ({tidesData.nextEvent.dayLabel}) ·{' '}
                    <strong>{tidesData.nextEvent.timeFormatted}</strong>
                  </span>
                  <span className="tides-next-countdown">
                    {tidesData.nextEvent.countdownText}
                  </span>
                </div>
              </div>
            )}

            {/* Grille 2 colonnes : Marées hautes vs Marées basses */}
            <div className="tides-cols-grid">
              {/* Colonne 1 : Marées hautes */}
              <div className="tides-col-card">
                <div className="tides-col-header" style={{ color: '#34d399' }}>
                  <ArrowUpIcon size={14} />
                  <span style={{ color: 'var(--text-primary, #f2e7d2)' }}>{appT.highTidesLabel}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {tidesData.highTides.length > 0 ? (
                    tidesData.highTides.map((ev, idx) => (
                      <div key={`high-${idx}-${ev.time.getTime()}`} className="tides-time-row">
                        <span className="tides-day-tag">{ev.dayLabel}</span>
                        <span className={`tides-time-pill${ev.isNext ? ' is-next-high' : ''}`}>
                          {ev.timeFormatted}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span style={{ textAlign: 'center', opacity: 0.5, padding: '8px 0' }}>-</span>
                  )}
                </div>
              </div>

              {/* Colonne 2 : Marées basses */}
              <div className="tides-col-card">
                <div className="tides-col-header" style={{ color: '#38bdf8' }}>
                  <ArrowDownIcon size={14} />
                  <span style={{ color: 'var(--text-primary, #f2e7d2)' }}>{appT.lowTidesLabel}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {tidesData.lowTides.length > 0 ? (
                    tidesData.lowTides.map((ev, idx) => (
                      <div key={`low-${idx}-${ev.time.getTime()}`} className="tides-time-row">
                        <span className="tides-day-tag">{ev.dayLabel}</span>
                        <span className={`tides-time-pill${ev.isNext ? ' is-next-low' : ''}`}>
                          {ev.timeFormatted}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span style={{ textAlign: 'center', opacity: 0.5, padding: '8px 0' }}>-</span>
                  )}
                </div>
              </div>
            </div>

            {/* Prochaine vive-eau */}
            {tidesData.nextSpringFormatted && (
              <div className="tides-next-spring-row">
                <span style={{ color: '#f59e0b', display: 'inline-flex', alignItems: 'center' }}>
                  <SparklesIcon size={14} />
                </span>
                <span className="tides-next-spring-label">{appT.nextSpringTide} :</span>
                <span className="tides-next-spring-value">
                  {tidesData.nextSpringFormatted}{' '}
                  {tidesData.nextSpringTypeLabel ? `(${tidesData.nextSpringTypeLabel})` : ''}
                </span>
              </div>
            )}

            {/* Note d'honnêteté astronomique */}
            <div className="tides-honesty-note">
              <span style={{ flexShrink: 0, marginTop: 1, color: 'var(--text-muted, #94a3b8)' }}>
                <InfoIcon size={15} />
              </span>
              <span>{appT.tidesHonestyNote}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
