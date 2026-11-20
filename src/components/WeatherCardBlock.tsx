'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { WeatherLottieIcon } from '@/components/WeatherLottieIcon';
import type { SupportedLocale } from '@/components/DynamicSkyBanner';

interface TideEvent {
  time: string;
  heightM: number;
  isHigh: boolean;
}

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
  isDay: boolean;
  minTempC?: number;
  maxTempC?: number;
  timezone?: string;
  tides?: TideEvent[];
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
    cloudCover: 'Nébulosité',
    tides: 'Marées',
    highTide: 'Haute mer',
    lowTide: 'Basse mer',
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
    cloudCover: 'Cloud cover',
    tides: 'Tides',
    highTide: 'High tide',
    lowTide: 'Low tide',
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
    cloudCover: 'الغيوم',
    tides: 'المد والجزر',
    highTide: 'مد',
    lowTide: 'جزر',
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

/** Calcul simplifié de marées par harmoniques lunaires (approximation côtière ~±20 cm) */
function computeSimpleTides(lat: number, lon: number, now: Date, utcOffsetSeconds: number): TideEvent[] {
  const M2 = 12.4206 * 3600 * 1000;
  const S2 = 12 * 3600 * 1000;
  const ampM = Math.max(0.3, 1.5 * Math.cos((lat * Math.PI) / 180));
  const ampS = ampM * 0.3;
  const ref = new Date(2000, 0, 1).getTime();
  const phase = (lon / 180) * Math.PI;

  const tides: TideEvent[] = [];
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + 48 * 3600 * 1000;

  const getH = (t: number) => {
    const dt = t - ref;
    return ampM * Math.cos((2 * Math.PI * dt) / M2 + phase) +
           ampS * Math.cos((2 * Math.PI * dt) / S2 + phase * 0.5);
  };

  const step = 5 * 60 * 1000;
  let prevH = getH(start.getTime());
  let direction = getH(start.getTime() + step) > prevH ? 1 : -1;

  for (let t = start.getTime() + step; t < end; t += step) {
    const h = getH(t);
    const newDir = h > prevH ? 1 : h < prevH ? -1 : direction;
    if (newDir !== direction) {
      const isHigh = direction === 1;
      const d = new Date(t - step + utcOffsetSeconds * 1000);
      const hStr = d.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
      const heightM = parseFloat((isHigh ? 1.4 + Math.abs(prevH) * 0.3 : Math.max(0.3, 0.8 - Math.abs(prevH) * 0.25)).toFixed(2));
      tides.push({ time: hStr, heightM, isHigh });
      if (tides.length >= 4) break;
      direction = newDir;
    }
    prevH = h;
  }
  return tides;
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
  const isRTL = locale === 'ar';
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(new Date());

  const tides = useMemo(() => {
    return computeSimpleTides(lat, lon, now, 0);
  }, [lat, lon, now]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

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
      'surface_pressure', 'visibility', 'is_day', 'dew_point_2m',
    ].join(','));
    url.searchParams.set('daily', [
      'temperature_2m_max', 'temperature_2m_min',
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
        const tides = computeSimpleTides(lat, lon, new Date(), data.utc_offset_seconds ?? 0);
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
          isDay,
          minTempC: daily.temperature_2m_min?.[0] !== undefined ? Math.round(daily.temperature_2m_min[0]) : undefined,
          maxTempC: daily.temperature_2m_max?.[0] !== undefined ? Math.round(daily.temperature_2m_max[0]) : undefined,
          timezone: data.timezone,
          tides,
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

  const localTimeStr = useMemo(() => {
    try {
      const tz = timeZone ?? weather?.timezone;
      return now.toLocaleTimeString(locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr', {
        hour: '2-digit', minute: '2-digit', timeZone: tz,
      });
    } catch {
      return '';
    }
  }, [now, timeZone, weather?.timezone, locale]);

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

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* En-tête identique aux cartes précédentes, en dehors de la sous-carte météo */}
      <div className="sky-times-section-header" style={{ marginBottom: 16 }}>
        <h2 className="sky-times-title">{t.title}</h2>
        <span className="sky-times-section-line" aria-hidden />
      </div>

      {/* 1. Sous-carte HERO : météo actuelle */}
      <div className="weather-hero gold-border-card" style={{ margin: 0 }}>
        {/* Température + description + icône Lottie */}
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

        {/* Mini-cartes : Point de rosée + Nébulosité sur une seule ligne */}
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
              <span className="weather-thermal-val" style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                {weather.dewPointC}°C
              </span>
              <span className="weather-thermal-sub" style={{ fontSize: '0.75rem' }}>
                ({getDewPointComfort(weather.dewPointC, locale)})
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
              <span className="weather-thermal-icon">☁️</span>
              <span className="weather-thermal-title">{t.cloudCover}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span className="weather-thermal-val" style={{ fontSize: '1.05rem', fontWeight: 600 }}>
                {weather.cloudCoverPct}%
              </span>
              <span className="weather-thermal-sub" style={{ fontSize: '0.75rem' }}>
                ({getCloudCoverLabel(weather.cloudCoverPct, locale)})
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Sous-cartes : Métriques rapides (Vent, Humidité, Pression, Visibilité) */}
      <div className="weather-metrics" style={{ margin: 0 }}>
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
        <div className="weather-metric-card gold-border-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.95rem' }}>💧</span>
            <span className="metric-label">{t.humidity}</span>
          </div>
          <span className="metric-value">{weather.humidity}%</span>
        </div>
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
        </div>
      </div>

      {/* 3. Sous-cartes : Marées */}
      {tides && tides.length > 0 && (
        <div className="weather-section" style={{ marginTop: 2 }}>
          <span className="weather-section-label">🌊 {t.tides}</span>
          <div className="weather-tides-grid">
            {tides.map((tide, idx) => (
              <div key={idx} className={`weather-tide-card gold-border-card${tide.isHigh ? ' tide-high' : ' tide-low'}`}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <span className="tide-icon" style={{ fontSize: '0.85rem' }}>{tide.isHigh ? '📈' : '📉'}</span>
                  <span className="tide-label">{tide.isHigh ? t.highTide : t.lowTide}</span>
                </div>
                <span className="tide-time">{tide.time}</span>
                <span className="tide-height">{tide.heightM > 0 ? '+' : ''}{tide.heightM} {t.m}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
