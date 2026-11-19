'use client';

/**
 * WeatherPanel — Panneau météo complet (identique à WeatherCard + WeatherSummaryCard de l'app Wal-Asr)
 * Source : Open-Meteo (gratuit, pas de clé)
 * Sections : Hero courant · Métriques rapides · Prévisions 24h · Prévisions 7 jours · Marées
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { WeatherLottieIcon } from '@/components/WeatherLottieIcon';
import { POPULAR_CITIES, type CityPreset, type SupportedLocale } from '@/components/DynamicSkyBanner';

// ─── Types ────────────────────────────────────────────────────────────────────

interface HourlyWeather {
  time: string;        // "2026-11-19T14:00"
  tempC: number;
  conditionCode: number;
  precipProbPct: number;
  windKmh: number;
  isDay: boolean;
}

interface DailyWeather {
  date: string;        // "2026-11-19"
  dayLabel: string;
  conditionCode: number;
  maxTempC: number;
  minTempC: number;
  precipProbPct: number;
}

interface TideEvent {
  time: string;
  heightM: number;
  isHigh: boolean;
}

interface CurrentWeather {
  tempC: number;
  feelsLikeC: number;
  description: string;
  conditionCode: number;
  humidity: number;
  windKph: number;
  windDirDeg: number;
  precipProbPct: number;
  pressureHpa: number;
  visibilityM: number;
  cloudCoverPct: number;
  dewPointC: number;
  isDay: boolean;
  hourly: HourlyWeather[];
  daily: DailyWeather[];
  tides?: TideEvent[];
  lat: number;
  lon: number;
  utcOffsetSeconds: number;
  timezone: string;
}

// ─── i18n ─────────────────────────────────────────────────────────────────────

interface WeatherTrans {
  title: string;
  currentWeather: string;
  feelsLike: string;
  humidity: string;
  wind: string;
  pressure: string;
  visibility: string;
  dewPoint: string;
  cloudCover: string;
  forecast24h: string;
  forecast7d: string;
  tides: string;
  highTide: string;
  lowTide: string;
  now: string;
  today: string;
  loading: string;
  error: string;
  place: string;
  precipProb: string;
  minMax: string;
  kmh: string;
  hPa: string;
  km: string;
  m: string;
}

const I18N: Record<SupportedLocale, WeatherTrans> = {
  fr: {
    title: 'Météo',
    currentWeather: 'MÉTÉO ACTUELLE',
    feelsLike: 'Ressenti',
    humidity: 'Humidité',
    wind: 'Vent',
    pressure: 'Pression',
    visibility: 'Visibilité',
    dewPoint: 'Point de rosée',
    cloudCover: 'Nébulosité',
    forecast24h: 'PRÉVISIONS 24 HEURES',
    forecast7d: 'PRÉVISIONS 7 JOURS',
    tides: 'MARÉES',
    highTide: 'Haute mer',
    lowTide: 'Basse mer',
    now: 'Maint.',
    today: 'Auj.',
    loading: 'Chargement…',
    error: 'Données météo indisponibles',
    place: 'Lieu :',
    precipProb: 'Préc.',
    minMax: 'min / max',
    kmh: 'km/h',
    hPa: 'hPa',
    km: 'km',
    m: 'm',
  },
  en: {
    title: 'Weather',
    currentWeather: 'CURRENT WEATHER',
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    pressure: 'Pressure',
    visibility: 'Visibility',
    dewPoint: 'Dew point',
    cloudCover: 'Cloud cover',
    forecast24h: '24-HOUR FORECAST',
    forecast7d: '7-DAY FORECAST',
    tides: 'TIDES',
    highTide: 'High tide',
    lowTide: 'Low tide',
    now: 'Now',
    today: 'Today',
    loading: 'Loading…',
    error: 'Weather data unavailable',
    place: 'Location:',
    precipProb: 'Rain',
    minMax: 'min / max',
    kmh: 'km/h',
    hPa: 'hPa',
    km: 'km',
    m: 'm',
  },
  ar: {
    title: 'الطقس',
    currentWeather: 'الطقس الحالي',
    feelsLike: 'المحسوسة',
    humidity: 'الرطوبة',
    wind: 'الرياح',
    pressure: 'الضغط',
    visibility: 'الرؤية',
    dewPoint: 'نقطة الندى',
    cloudCover: 'الغيوم',
    forecast24h: 'توقعات ٢٤ ساعة',
    forecast7d: 'توقعات ٧ أيام',
    tides: 'المد والجزر',
    highTide: 'مد',
    lowTide: 'جزر',
    now: 'الآن',
    today: 'اليوم',
    loading: 'جارٍ التحميل…',
    error: 'بيانات الطقس غير متاحة',
    place: 'الموقع:',
    precipProb: 'مطر',
    minMax: 'أدنى / أقصى',
    kmh: 'كم/س',
    hPa: 'هPa',
    km: 'كم',
    m: 'م',
  },
};

// ─── WMO → OWM code + libellé ─────────────────────────────────────────────────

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

const DAY_NAMES_FR = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
const DAY_NAMES_EN = ['Sun.', 'Mon.', 'Tue.', 'Wed.', 'Thu.', 'Fri.', 'Sat.'];
const DAY_NAMES_AR = ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت'];

function getDayName(dateStr: string, locale: SupportedLocale, todayStr: string, t: WeatherTrans): string {
  if (dateStr === todayStr) return t.today;
  const d = new Date(dateStr + 'T12:00:00Z');
  const idx = d.getUTCDay();
  if (locale === 'ar') return DAY_NAMES_AR[idx] ?? '';
  if (locale === 'en') return DAY_NAMES_EN[idx] ?? '';
  return DAY_NAMES_FR[idx] ?? '';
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

// ─── Fetch Open-Meteo ─────────────────────────────────────────────────────────

async function fetchWeather(lat: number, lon: number): Promise<CurrentWeather> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', lat.toFixed(4));
  url.searchParams.set('longitude', lon.toFixed(4));
  url.searchParams.set('current', [
    'temperature_2m', 'apparent_temperature', 'relative_humidity_2m',
    'weather_code', 'cloud_cover', 'wind_speed_10m', 'wind_direction_10m',
    'surface_pressure', 'visibility', 'is_day', 'precipitation',
    'dew_point_2m',
  ].join(','));
  url.searchParams.set('hourly', [
    'temperature_2m', 'precipitation_probability', 'weather_code',
    'wind_speed_10m', 'is_day',
  ].join(','));
  url.searchParams.set('daily', [
    'weather_code', 'temperature_2m_max', 'temperature_2m_min',
    'precipitation_probability_max',
  ].join(','));
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('forecast_days', '7');
  url.searchParams.set('wind_speed_unit', 'kmh');

  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
  const data = await res.json();

  const cur = data.current ?? {};
  const rawWmo = cur.weather_code ?? 0;
  const isDay = cur.is_day === 1;
  const cloudCover = cur.cloud_cover ?? -1;
  const { code: conditionCode, desc: description } = wmoToOwm(rawWmo, isDay, cloudCover);

  const utcOffsetSeconds: number = data.utc_offset_seconds ?? 0;
  const timezone: string = data.timezone ?? 'UTC';

  // Prévisions horaires (sur 7j = 168h)
  const times: string[] = data.hourly?.time ?? [];
  const hTemps: number[] = data.hourly?.temperature_2m ?? [];
  const hWmos: number[] = data.hourly?.weather_code ?? [];
  const hPops: number[] = data.hourly?.precipitation_probability ?? [];
  const hWinds: number[] = data.hourly?.wind_speed_10m ?? [];
  const hIsDay: number[] = data.hourly?.is_day ?? [];

  const hourly: HourlyWeather[] = times.map((time: string, i: number) => {
    const hDay = hIsDay[i] === 1;
    const { code } = wmoToOwm(hWmos[i] ?? 0, hDay, -1);
    return {
      time,
      tempC: Math.round(hTemps[i] ?? 0),
      conditionCode: code,
      precipProbPct: hPops[i] ?? 0,
      windKmh: Math.round(hWinds[i] ?? 0),
      isDay: hDay,
    };
  });

  // Prévisions journalières
  const dDates: string[] = data.daily?.time ?? [];
  const dWmos: number[] = data.daily?.weather_code ?? [];
  const dMaxs: number[] = data.daily?.temperature_2m_max ?? [];
  const dMins: number[] = data.daily?.temperature_2m_min ?? [];
  const dPops: number[] = data.daily?.precipitation_probability_max ?? [];
  const todayStr = dDates[0] ?? '';

  const daily: DailyWeather[] = dDates.map((date: string, i: number) => {
    const { code } = wmoToOwm(dWmos[i] ?? 0, true, -1);
    return {
      date,
      dayLabel: i === 0 ? 'Auj.' : (DAY_NAMES_FR[new Date(date + 'T12:00:00Z').getUTCDay()] ?? ''),
      conditionCode: code,
      maxTempC: Math.round(dMaxs[i] ?? 0),
      minTempC: Math.round(dMins[i] ?? 0),
      precipProbPct: dPops[i] ?? 0,
    };
  });

  // Marées simulées (harmoniques de base, service complet dans tidesService.ts de l'app)
  const tides = computeSimpleTides(lat, lon, new Date(), utcOffsetSeconds);

  return {
    tempC: Math.round(cur.temperature_2m ?? 0),
    feelsLikeC: Math.round(cur.apparent_temperature ?? 0),
    description,
    conditionCode,
    humidity: Math.round(cur.relative_humidity_2m ?? 0),
    windKph: Math.round(cur.wind_speed_10m ?? 0),
    windDirDeg: cur.wind_direction_10m ?? 0,
    precipProbPct: 0,
    pressureHpa: Math.round(cur.surface_pressure ?? 1013),
    visibilityM: cur.visibility ?? 10000,
    cloudCoverPct: cloudCover >= 0 ? cloudCover : 0,
    dewPointC: Math.round(cur.dew_point_2m ?? 15),
    isDay,
    hourly,
    daily,
    tides,
    lat,
    lon,
    utcOffsetSeconds,
    timezone,
  };
}

/** Calcul simplifié de marées par harmoniques lunaires (approximation côtière ~±20 cm) */
function computeSimpleTides(lat: number, lon: number, now: Date, utcOffsetSeconds: number): TideEvent[] {
  // Période lunaire M2 ≈ 12.42h, S2 ≈ 12h
  const M2 = 12.4206 * 3600 * 1000; // ms
  const S2 = 12 * 3600 * 1000;
  // Amplitude grossière selon latitude (réduite à l'équateur)
  const ampM = Math.max(0.3, 1.5 * Math.cos((lat * Math.PI) / 180));
  const ampS = ampM * 0.3;
  const ref = new Date(2000, 0, 1).getTime();
  const phase = lon / 180 * Math.PI;

  const tides: TideEvent[] = [];
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + 48 * 3600 * 1000;

  // Cherche les extrema (haut / bas) sur 48h
  let prev = 999;
  let direction = 0; // 1 = montant, -1 = descendant
  for (let t = start.getTime(); t < end; t += 10 * 60 * 1000) {
    const dt = t - ref;
    const h = ampM * Math.cos((2 * Math.PI * dt) / M2 + phase) +
              ampS * Math.cos((2 * Math.PI * dt) / S2 + phase * 0.5);
    const newDir = h > prev ? 1 : h < prev ? -1 : direction;
    if (newDir !== direction && direction !== 0) {
      // Extremum trouvé
      const d = new Date(t + utcOffsetSeconds * 1000);
      const hStr = d.toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
      tides.push({ time: hStr, heightM: parseFloat(prev.toFixed(2)), isHigh: direction === 1 });
      if (tides.length >= 4) break;
    }
    prev = h;
    direction = newDir;
  }
  return tides;
}

// ─── Active 24h forecast ──────────────────────────────────────────────────────

function getActive24h(hourly: HourlyWeather[], now: Date, utcOffsetSeconds: number): HourlyWeather[] {
  if (!hourly.length) return [];
  const nowMs = now.getTime();
  const toMs = (iso: string) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
    if (!m) return 0;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - utcOffsetSeconds * 1000;
  };
  let idx = hourly.findIndex((h) => {
    const ms = toMs(h.time);
    return ms <= nowMs && ms + 3600000 > nowMs;
  });
  if (idx < 0) idx = 0;
  return hourly.slice(idx, idx + 24);
}

// ─── Composant principal ──────────────────────────────────────────────────────

interface WeatherPanelProps {
  locale: SupportedLocale;
}

export function WeatherPanel({ locale }: WeatherPanelProps) {
  const t = I18N[locale];
  const isRTL = locale === 'ar';

  const [selectedCity, setSelectedCity] = useState<CityPreset>(POPULAR_CITIES[0]!);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(new Date());

  // Tick horloge
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  // Fetch météo au changement de ville
  useEffect(() => {
    setLoading(true);
    setError(false);
    fetchWeather(selectedCity.lat, selectedCity.lon)
      .then(setWeather)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [selectedCity]);

  const displayHourly = useMemo(() => {
    if (!weather) return [];
    return getActive24h(weather.hourly, now, weather.utcOffsetSeconds);
  }, [weather, now]);

  const cityName = locale === 'ar' ? selectedCity.nameAr : locale === 'en' ? selectedCity.nameEn : selectedCity.nameFr;

  // Heure locale du lieu
  const localTimeStr = useMemo(() => {
    if (!weather) return '';
    try {
      return now.toLocaleTimeString(locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr', {
        hour: '2-digit', minute: '2-digit', timeZone: weather.timezone,
      });
    } catch {
      return '';
    }
  }, [now, weather, locale]);

  const todayStr = useMemo(() => {
    if (!weather) return '';
    try {
      return new Date(now.getTime() + weather.utcOffsetSeconds * 1000).toISOString().slice(0, 10);
    } catch { return ''; }
  }, [now, weather]);

  return (
    <div className={`weather-panel${isRTL ? ' rtl' : ''}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* ── En-tête : titre + sélecteur de ville ── */}
      <div className="sky-times-header">
        <div className="sky-times-title-row">
          <h2 className="sky-times-title">{t.title}</h2>
          <span className="sky-times-date">
            {now.toLocaleDateString(locale === 'ar' ? 'ar-SA' : locale === 'en' ? 'en-US' : 'fr-FR', {
              weekday: 'long', day: 'numeric', month: 'long',
            })}
          </span>
        </div>
        <div className="sky-times-city-selector">
          <label className="sky-times-city-label">{t.place}</label>
          <select
            className="sky-times-city-select"
            value={selectedCity.lat + ',' + selectedCity.lon}
            onChange={(e) => {
              const [lat, lon] = e.target.value.split(',').map(Number);
              const city = POPULAR_CITIES.find(c => c.lat === lat && c.lon === lon);
              if (city) setSelectedCity(city);
            }}
          >
            {POPULAR_CITIES.map((city) => (
              <option key={city.lat + ',' + city.lon} value={city.lat + ',' + city.lon}>
                {locale === 'ar' ? city.nameAr : locale === 'en' ? city.nameEn : city.nameFr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── États de chargement / erreur ── */}
      {loading && (
        <div className="weather-loading">
          <div className="weather-spinner" />
          <span>{t.loading}</span>
        </div>
      )}

      {error && !loading && (
        <div className="weather-error">
          <span>⚠ {t.error}</span>
        </div>
      )}

      {weather && !loading && !error && (
        <>
          {/* ══════════════════════════════════════════════════
              1. HERO — météo actuelle
          ══════════════════════════════════════════════════ */}
          <div className="weather-hero gold-border-card">
            {/* Badge section */}
            <div className="weather-hero-badge-row">
              <span className="sky-section-badge">⛅ {t.currentWeather}</span>
              <div className="weather-hero-meta">
                <span className="weather-hero-city">📍 {cityName}</span>
                {localTimeStr && <span className="weather-hero-time">🕐 {localTimeStr}</span>}
              </div>
            </div>

            <div className="weather-hero-divider" />

            {/* Main: icône + temp + description */}
            <div className="weather-hero-main">
              <div className="weather-hero-left">
                <div className="weather-hero-temp-row">
                  <span className="weather-hero-temp">{weather.tempC}°</span>
                  <div className="weather-hero-desc-wrap">
                    <span className="weather-hero-desc">{weather.description}</span>
                    <span className="weather-hero-feels">{t.feelsLike} {weather.feelsLikeC}°C</span>
                    {weather.daily[0] && (
                      <span className="weather-hero-minmax">
                        ↓ {weather.daily[0].minTempC}° / ↑ {weather.daily[0].maxTempC}°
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

            {/* Mini-cartes point de rosée + nébulosité */}
            <div className="weather-hero-thermal-row">
              <div className="weather-hero-thermal-card">
                <div className="weather-hero-thermal-header">
                  <span className="weather-thermal-icon">💧</span>
                  <span className="weather-thermal-title">{t.dewPoint}</span>
                </div>
                <span className="weather-thermal-val">{weather.dewPointC}°C</span>
                <span className="weather-thermal-sub">{getDewPointComfort(weather.dewPointC, locale)}</span>
              </div>
              <div className="weather-hero-thermal-card">
                <div className="weather-hero-thermal-header">
                  <span className="weather-thermal-icon">☁️</span>
                  <span className="weather-thermal-title">{t.cloudCover}</span>
                </div>
                <span className="weather-thermal-val">{weather.cloudCoverPct}%</span>
                <span className="weather-thermal-sub">
                  {weather.cloudCoverPct < 25 ? (locale === 'ar' ? 'صافٍ' : locale === 'en' ? 'Clear' : 'Dégagé') :
                   weather.cloudCoverPct < 50 ? (locale === 'ar' ? 'قليل السحب' : locale === 'en' ? 'Partly cloudy' : 'Peu nuageux') :
                   weather.cloudCoverPct < 80 ? (locale === 'ar' ? 'غائم جزئياً' : locale === 'en' ? 'Cloudy' : 'Nuageux') :
                   (locale === 'ar' ? 'ملبد' : locale === 'en' ? 'Overcast' : 'Couvert')}
                </span>
              </div>
            </div>
          </div>

          {/* ══════════════════════════════════════════════════
              2. MÉTRIQUES RAPIDES
          ══════════════════════════════════════════════════ */}
          <div className="weather-metrics">
            <MetricCard
              icon="💨"
              label={t.wind}
              value={`${weather.windKph} ${t.kmh}`}
              sub={getWindDir(weather.windDirDeg)}
            />
            <MetricCard
              icon="💧"
              label={t.humidity}
              value={`${weather.humidity}%`}
              sub=""
            />
            <MetricCard
              icon="🌡️"
              label={t.pressure}
              value={`${weather.pressureHpa} ${t.hPa}`}
              sub={weather.pressureHpa > 1013 ?
                (locale === 'ar' ? 'مرتفع' : locale === 'en' ? 'High' : 'Élevé') :
                (locale === 'ar' ? 'منخفض' : locale === 'en' ? 'Low' : 'Bas')}
            />
            <MetricCard
              icon="👁️"
              label={t.visibility}
              value={weather.visibilityM >= 1000
                ? `${(weather.visibilityM / 1000).toFixed(1)} ${t.km}`
                : `${weather.visibilityM} ${t.m}`}
              sub=""
            />
          </div>

          {/* ══════════════════════════════════════════════════
              3. PRÉVISIONS 24 HEURES
          ══════════════════════════════════════════════════ */}
          {displayHourly.length > 0 && (
            <div className="weather-section">
              <span className="weather-section-label">{t.forecast24h}</span>
              <div className="weather-hourly-scroll">
                {displayHourly.map((item, idx) => {
                  const label = idx === 0 ? t.now : item.time.slice(11, 16);
                  return (
                    <div key={idx} className={`weather-hourly-item${idx === 0 ? ' weather-hourly-now' : ''}`}>
                      <span className="weather-hourly-time">{label}</span>
                      <WeatherLottieIcon
                        conditionCode={item.conditionCode}
                        isDay={item.isDay}
                        size={40}
                      />
                      <span className="weather-hourly-temp">{item.tempC}°</span>
                      {item.precipProbPct > 10 && (
                        <span className="weather-hourly-pop">💧 {item.precipProbPct}%</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════
              4. PRÉVISIONS 7 JOURS
          ══════════════════════════════════════════════════ */}
          {weather.daily.length > 0 && (
            <div className="weather-section">
              <span className="weather-section-label">{t.forecast7d}</span>
              <div className="weather-daily-list">
                {weather.daily.map((day, idx) => {
                  const label = getDayName(day.date, locale, todayStr, t);
                  return (
                    <div key={idx} className={`weather-daily-item${idx === 0 ? ' weather-daily-today' : ''}`}>
                      <span className="weather-daily-day">{label}</span>
                      <WeatherLottieIcon
                        conditionCode={day.conditionCode}
                        isDay={true}
                        size={36}
                      />
                      <div className="weather-daily-range">
                        <span className="weather-daily-min">{day.minTempC}°</span>
                        <div className="weather-daily-bar">
                          <div
                            className="weather-daily-bar-fill"
                            style={{
                              left: `${Math.max(0, Math.min(100, (day.minTempC + 20) / 70 * 100))}%`,
                              right: `${Math.max(0, Math.min(100, 100 - (day.maxTempC + 20) / 70 * 100))}%`,
                            }}
                          />
                        </div>
                        <span className="weather-daily-max">{day.maxTempC}°</span>
                      </div>
                      {day.precipProbPct > 10 && (
                        <span className="weather-daily-pop">💧 {day.precipProbPct}%</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════════════
              5. MARÉES
          ══════════════════════════════════════════════════ */}
          {weather.tides && weather.tides.length > 0 && (
            <div className="weather-section">
              <span className="weather-section-label">🌊 {t.tides}</span>
              <div className="weather-tides-grid">
                {weather.tides.map((tide, idx) => (
                  <div key={idx} className={`weather-tide-card gold-border-card${tide.isHigh ? ' tide-high' : ' tide-low'}`}>
                    <span className="tide-icon">{tide.isHigh ? '📈' : '📉'}</span>
                    <span className="tide-label">{tide.isHigh ? t.highTide : t.lowTide}</span>
                    <span className="tide-time">{tide.time}</span>
                    <span className="tide-height">{tide.heightM > 0 ? '+' : ''}{tide.heightM} {t.m}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─── Composant MetricCard ─────────────────────────────────────────────────────

function MetricCard({ icon, label, value, sub }: {
  icon: string;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="weather-metric-card gold-border-card">
      <span className="metric-icon">{icon}</span>
      <span className="metric-label">{label}</span>
      <span className="metric-value">{value}</span>
      {sub && <span className="metric-sub">{sub}</span>}
    </div>
  );
}
