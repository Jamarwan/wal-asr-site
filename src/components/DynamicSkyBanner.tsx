'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import SkyBodyReadout from '@/components/SkyBodyReadout';
import { usePathname } from 'next/navigation';
import * as Astronomy from 'astronomy-engine';
import { computeDynamicBannerState, getSunAltitude } from '@/shared/DynamicBanner';
import { getApparentAltitude } from '@/shared/astronomyPhysics';
import { fetchCurrentWeather, resolveHourlyWmo, type CurrentWeather } from '@/shared/weatherService';
import { wmoToOwm } from '@/lib/liveWeather';
import { getLocationDateParts, wallTimeToInstant } from '@/shared/timeZoneUtils';
import {
  HOME_BANNERS,
  getHomeBannerXml,
  type HomeBannerKey,
} from '@/shared/banners/bannersCatalog';
import { getMoonView } from '@/shared/moonDisplay';
import { getAstronomicalHijriDate } from '@/shared/hijriUmmAlQura';
import { getSunAstronomicalData } from '@/shared/astronomyMetrics';

export type SupportedLocale = 'fr' | 'en' | 'ar';

export interface CityPreset {
  nameFr: string;
  nameEn: string;
  nameAr: string;
  lat: number;
  lon: number;
  /** Fuseau IANA du lieu */
  timeZone: string;
}

export const POPULAR_CITIES: CityPreset[] = [
  { nameFr: 'Dakar', nameEn: 'Dakar', nameAr: 'دكار', lat: 14.7167, lon: -17.4677, timeZone: 'Africa/Dakar' },
  { nameFr: 'La Mecque (Makkah)', nameEn: 'Makkah', nameAr: 'مكة المكرمة', lat: 21.4225, lon: 39.8262, timeZone: 'Asia/Riyadh' },
  { nameFr: 'Médine (Madinah)', nameEn: 'Madinah', nameAr: 'المدينة المنورة', lat: 24.4672, lon: 39.6111, timeZone: 'Asia/Riyadh' },
  { nameFr: 'Casablanca', nameEn: 'Casablanca', nameAr: 'الدار البيضاء', lat: 33.5731, lon: -7.5898, timeZone: 'Africa/Casablanca' },
  { nameFr: 'Le Caire', nameEn: 'Cairo', nameAr: 'القاهرة', lat: 30.0444, lon: 31.2357, timeZone: 'Africa/Cairo' },
  { nameFr: 'Paris', nameEn: 'Paris', nameAr: 'باريس', lat: 48.8566, lon: 2.3522, timeZone: 'Europe/Paris' },
  { nameFr: 'Istanbul', nameEn: 'Istanbul', nameAr: 'إسطنبول', lat: 41.0082, lon: 28.9784, timeZone: 'Europe/Istanbul' },
  { nameFr: 'Alger', nameEn: 'Algiers', nameAr: 'الجزائر', lat: 36.7538, lon: 3.0588, timeZone: 'Africa/Algiers' },
  { nameFr: 'Tunis', nameEn: 'Tunis', nameAr: 'تونس', lat: 36.8065, lon: 10.1815, timeZone: 'Africa/Tunis' },
  { nameFr: 'Dubaï', nameEn: 'Dubai', nameAr: 'دبي', lat: 25.2048, lon: 55.2708, timeZone: 'Asia/Dubai' },
  { nameFr: 'Jakarta', nameEn: 'Jakarta', nameAr: 'جاكرتا', lat: -6.2088, lon: 106.8456, timeZone: 'Asia/Jakarta' },
];

interface BannerTranslations {
  toggleSimulate: string;
  toggleHide: string;
  simTitle: string;
  liveBadge: string;
  sim24Badge: string;
  backToLive: string;
  closeSim: string;
  timeOfDay: string;
  sliderHint: string;
  dawn: string;
  sunrise: string;
  noon: string;
  sunset: string;
  dusk: string;
  night: string;
  landscape: string;
  placeLabel: string;
  observationPlace: string;
  myLocation: string;
  locating: string;
  moonPhases: {
    newMoon: string;
    waxingCrescent: string;
    firstQuarter: string;
    waxingGibbous: string;
    fullMoon: string;
    waningGibbous: string;
    lastQuarter: string;
    waningCrescent: string;
  };
}

const I18N_BANNER: Record<SupportedLocale, BannerTranslations> = {
  fr: {
    toggleSimulate: 'Simuler le ciel',
    toggleHide: 'Masquer',
    simTitle: 'Simulateur',
    liveBadge: 'En direct',
    sim24Badge: 'Simulation 24h',
    backToLive: '⏱ Revenir au direct',
    closeSim: 'Fermer',
    timeOfDay: 'Heure de la journée :',
    sliderHint: 'Glissez pour observer l’aube, le plein jour, le coucher et les étoiles',
    dawn: 'Aube',
    sunrise: 'Lever',
    noon: 'Zénith',
    sunset: 'Coucher',
    dusk: 'Crépuscule',
    night: 'Nuit',
    landscape: 'Paysage :',
    placeLabel: 'Lieu',
    observationPlace: 'Lieu d’observation :',
    myLocation: '📍 Ma position',
    locating: 'Localisation…',
    moonPhases: {
      newMoon: 'Nouvelle Lune',
      waxingCrescent: 'Premier Croissant',
      firstQuarter: 'Premier Quartier',
      waxingGibbous: 'Gibbeuse Croissante',
      fullMoon: 'Pleine Lune',
      waningGibbous: 'Gibbeuse Décroissante',
      lastQuarter: 'Dernier Quartier',
      waningCrescent: 'Dernier Croissant',
    },
  },
  en: {
    toggleSimulate: 'Simulate sky',
    toggleHide: 'Hide',
    simTitle: 'Simulator',
    liveBadge: 'Live',
    sim24Badge: '24h Simulation',
    backToLive: '⏱ Back to live',
    closeSim: 'Close',
    timeOfDay: 'Time of day:',
    sliderHint: 'Slide to observe dawn, daylight, sunset and stars',
    dawn: 'Dawn',
    sunrise: 'Sunrise',
    noon: 'Noon',
    sunset: 'Sunset',
    dusk: 'Dusk',
    night: 'Night',
    landscape: 'Landscape:',
    placeLabel: 'Place',
    observationPlace: 'Observation place:',
    myLocation: '📍 My location',
    locating: 'Locating…',
    moonPhases: {
      newMoon: 'New Moon',
      waxingCrescent: 'Waxing Crescent',
      firstQuarter: 'First Quarter',
      waxingGibbous: 'Waxing Gibbous',
      fullMoon: 'Full Moon',
      waningGibbous: 'Waning Gibbous',
      lastQuarter: 'Last Quarter',
      waningCrescent: 'Waning Crescent',
    },
  },
  ar: {
    toggleSimulate: 'محاكاة السماء',
    toggleHide: 'إخفاء',
    simTitle: 'المحاكي',
    liveBadge: 'مباشر',
    sim24Badge: 'محاكاة 24 ساعة',
    backToLive: '⏱ العودة للمباشر',
    closeSim: 'إغلاق',
    timeOfDay: 'الوقت من اليوم:',
    sliderHint: 'حرّك الشريط لمشاهدة الفجر والشروق والزوال والغروب والنجوم',
    dawn: 'الفجر',
    sunrise: 'الشروق',
    noon: 'الزوال',
    sunset: 'الغروب',
    dusk: 'الشفق',
    night: 'الليل',
    landscape: 'المشهد :',
    placeLabel: 'المكان',
    observationPlace: 'مكان الرصد:',
    myLocation: '📍 موقعي الحالي',
    locating: 'جارٍ التحديد…',
    moonPhases: {
      newMoon: 'محاق',
      waxingCrescent: 'هلال متزايد',
      firstQuarter: 'تربيع أول',
      waxingGibbous: 'أحدب متزايد',
      fullMoon: 'بدر',
      waningGibbous: 'أحدب متناقص',
      lastQuarter: 'تربيع أخير',
      waningCrescent: 'هلال متناقص',
    },
  },
};

export interface DynamicSkyBannerProps {
  children?: React.ReactNode;
  defaultBannerId?: HomeBannerKey;
  showControls?: boolean;
  initialExpanded?: boolean;
  className?: string;
  locale?: SupportedLocale;
}

function getAltitudeIcon(alt: number): string {
  if (alt > 8) return '☀️';
  if (alt > 0) return '🌅';
  if (alt > -6) return '🌆';
  if (alt > -12) return '🌌';
  if (alt > -18) return '🔭';
  return '🌙';
}

function getMoonPhaseInfo(
  fraction: number,
  isWaxing: boolean,
  dict: BannerTranslations['moonPhases']
): { name: string; icon: string } {
  if (fraction < 0.02) return { name: dict.newMoon, icon: '🌑' };
  if (fraction > 0.98) return { name: dict.fullMoon, icon: '🌕' };
  if (fraction >= 0.45 && fraction <= 0.55) {
    return isWaxing
      ? { name: dict.firstQuarter, icon: '🌓' }
      : { name: dict.lastQuarter, icon: '🌗' };
  }
  if (fraction < 0.5) {
    return isWaxing
      ? { name: dict.waxingCrescent, icon: '🌒' }
      : { name: dict.waningCrescent, icon: '🌘' };
  }
  return isWaxing
    ? { name: dict.waxingGibbous, icon: '🌔' }
    : { name: dict.waningGibbous, icon: '🌖' };
}

export default function DynamicSkyBanner({
  children,
  defaultBannerId = 'bg-1',
  showControls = true,
  initialExpanded = false,
  className = '',
  locale: propLocale,
}: DynamicSkyBannerProps) {
  const pathname = usePathname();
  const locale: SupportedLocale =
    propLocale ??
    (pathname?.startsWith('/ar') ? 'ar' : pathname?.startsWith('/en') ? 'en' : 'fr');
  const t = I18N_BANNER[locale];

  // Bannière sélectionnée (bg-4 Désert des Caravanes par défaut)
  const [bannerId, setBannerId] = useState<HomeBannerKey>(defaultBannerId);

  // Position géographique
  const [city, setCity] = useState<CityPreset>(POPULAR_CITIES[0]); // Dakar
  const [customCoord, setCustomCoord] = useState<{ lat: number; lon: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Heure réelle & Simulation (date déterministe en SSR)
  const [mounted, setMounted] = useState(false);
  const [realTime, setRealTime] = useState<Date>(() => new Date(2026, 0, 1, 12, 0, 0));
  const [isSimulating, setIsSimulating] = useState(false);
  const [simMinutes, setSimMinutes] = useState<number>(12 * 60);

  // Volet des contrôles
  const [isExpanded, setIsExpanded] = useState(initialExpanded);

  // Initialisation immédiate au montage client
  useEffect(() => {
    setMounted(true);
    const now = new Date();
    setRealTime(now);
  }, []);


  // Coordonnées actives
  const activeLat = customCoord ? customCoord.lat : city.lat;
  const activeLon = customCoord ? customCoord.lon : city.lon;

  // Géolocalisation navigateur
  const handleUseLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        setCustomCoord({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
      },
      () => {
        setIsLocating(false);
      },
      { timeout: 8000 }
    );
  }, []);

  // Météo réelle du lieu (même récupération que l'application), rafraîchie toutes les 15 minutes
  const [liveWeather, setLiveWeather] = useState<CurrentWeather | null>(null);
  useEffect(() => {
    let dead = false;
    const load = () => {
      fetchCurrentWeather(activeLat, activeLon, '')
        .then((w) => { if (!dead) setLiveWeather(w.isSimulated ? null : w); })
        .catch(() => { if (!dead) setLiveWeather(null); });
    };
    setLiveWeather(null);
    load();
    const id = setInterval(load, 15 * 60_000);
    return () => { dead = true; clearInterval(id); };
  }, [activeLat, activeLon]);

  // Fuseau du lieu affiché : celui de la ville choisie, sinon celui renvoyé par la météo, sinon celui du navigateur
  const browserTz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, []);
  const placeTz = customCoord ? (liveWeather?.timezone ?? browserTz) : city.timeZone;
  const minutesOfDayAt = useCallback((d: Date) => {
    const p = getLocationDateParts(d, placeTz);
    return p.hour * 60 + p.minute;
  }, [placeTz]);

  // Tick chaque seconde
  useEffect(() => {
    if (!mounted || isSimulating) return;
    const tick = () => {
      const now = new Date();
      setRealTime(now);
      setSimMinutes(minutesOfDayAt(now));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [mounted, isSimulating, minutesOfDayAt]);

  // Conversion d'une chaîne "HH:MM" en minutes de la journée
  const parseHM = useCallback((timeStr: string | undefined): number | null => {
    if (!timeStr || !timeStr.includes(':')) return null;
    const parts = timeStr.split(':');
    const h = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    return h * 60 + m;
  }, []);

  // Jour civil du LIEU : les calculs du jour (lever, zénith, coucher, repères) ne sont refaits qu'au changement de jour,
  // et non à chaque seconde du direct.
  const dayKey = mounted
    ? (() => { const p = getLocationDateParts(realTime, placeTz); return `${p.year}-${p.month}-${p.day}`; })()
    : '';

  // Source de vérité unique pour les calculs astronomiques : wal-asr
  /* eslint-disable react-hooks/exhaustive-deps */
  const sunAstro = useMemo(() => {
    if (!mounted) return null;
    const day = getLocationDateParts(realTime, placeTz);
    // Midi local comme ancre pour les calculs éphémérides du jour
    const anchorDate = wallTimeToInstant(day.year, day.month, day.day, 12, 0, placeTz);
    try {
      return getSunAstronomicalData(activeLat, activeLon, anchorDate, undefined, placeTz);
    } catch {
      return null;
    }
  }, [mounted, dayKey, placeTz, activeLat, activeLon]);

  // Alignement physique de la bannière : repères où le centre du disque solaire atteint alt = 0°
  // pour que le soleil soit exactement sur l'horizon au lever et au coucher.
  const visualAlignment = useMemo(() => {
    if (!mounted || !sunAstro) return null;
    const day = getLocationDateParts(realTime, placeTz);
    const noonApprox = wallTimeToInstant(day.year, day.month, day.day, 12, 0, placeTz);

    try {
      const obs = new Astronomy.Observer(activeLat, activeLon, 0);
      const transit = Astronomy.SearchHourAngle(Astronomy.Body.Sun, obs, 0, noonApprox);
      const noonMs = transit ? transit.time.date.getTime() : noonApprox.getTime();

      // Lever : instant précis où le centre du soleil atteint 0° (sur l'horizon)
      let lo = noonMs - 12 * 3600000, hi = noonMs;
      for (let i = 0; i < 35; i++) {
        const mid = (lo + hi) / 2;
        const eq = Astronomy.Equator(Astronomy.Body.Sun, new Date(mid), obs, true, true);
        const alt = Astronomy.Horizon(new Date(mid), obs, eq.ra, eq.dec, 'normal').altitude;
        if (alt < 0) lo = mid; else hi = mid;
      }
      const riseMs0 = (lo + hi) / 2;

      // Coucher : instant précis où le centre du soleil atteint 0° (sur l'horizon)
      lo = noonMs; hi = noonMs + 12 * 3600000;
      for (let i = 0; i < 35; i++) {
        const mid = (lo + hi) / 2;
        const eq = Astronomy.Equator(Astronomy.Body.Sun, new Date(mid), obs, true, true);
        const alt = Astronomy.Horizon(new Date(mid), obs, eq.ra, eq.dec, 'normal').altitude;
        if (alt > 0) lo = mid; else hi = mid;
      }
      const setMs0 = (lo + hi) / 2;

      return { noonMs, riseMs0, setMs0 };
    } catch {
      return null;
    }
  }, [mounted, sunAstro, dayKey, placeTz, activeLat, activeLon]);
  /* eslint-enable react-hooks/exhaustive-deps */

  // Calcul de la date active (en direct ou synchronisée avec le simulateur 24h)
  const activeDate = useMemo(() => {
    if (!isSimulating) return realTime;

    const day = getLocationDateParts(realTime, placeTz);
    const rawInstant = wallTimeToInstant(
      day.year,
      day.month,
      day.day,
      Math.floor(simMinutes / 60),
      Math.floor(simMinutes % 60),
      placeTz
    );

    if (!visualAlignment || !sunAstro) return rawInstant;

    const riseMin = parseHM(sunAstro.riseStr);
    const setMin = parseHM(sunAstro.setStr);
    const noonMin = parseHM(sunAstro.transitStr);

    if (riseMin === null || setMin === null || noonMin === null) return rawInstant;

    const { noonMs, riseMs0, setMs0 } = visualAlignment;
    const mid00Ms = wallTimeToInstant(day.year, day.month, day.day, 0, 0, placeTz).getTime();
    const mid24Ms = wallTimeToInstant(day.year, day.month, day.day + 1, 0, 0, placeTz).getTime();

    let targetMs: number;
    if (simMinutes <= riseMin) {
      // 00:00 -> Lever officiel : interpolation douce de minuit jusqu'à l'horizon (0°)
      const t = simMinutes / riseMin;
      targetMs = mid00Ms + t * (riseMs0 - mid00Ms);
    } else if (simMinutes <= noonMin) {
      // Lever officiel -> Zénith : de l'horizon (0°) au zénith
      const t = (simMinutes - riseMin) / (noonMin - riseMin);
      targetMs = riseMs0 + t * (noonMs - riseMs0);
    } else if (simMinutes <= setMin) {
      // Zénith -> Coucher officiel : du zénith à l'horizon (0°)
      const t = (simMinutes - noonMin) / (setMin - noonMin);
      targetMs = noonMs + t * (setMs0 - noonMs);
    } else {
      // Coucher officiel -> 24:00 : de l'horizon (0°) à minuit suivant
      const t = (simMinutes - setMin) / (1440 - setMin);
      targetMs = setMs0 + t * (mid24Ms - setMs0);
    }

    return new Date(targetMs);
  }, [isSimulating, realTime, simMinutes, placeTz, visualAlignment, sunAstro, parseHM]);

  // XML source du thème
  const lightXml = useMemo(() => getHomeBannerXml(bannerId), [bannerId]);

  // Prévisions horaires (hier à demain) : servent à caler la météo sur l'heure choisie au curseur du simulateur.
  type HourlySeries = Record<string, Array<number | null>> & { time: number[] };
  const [hourlySeries, setHourlySeries] = useState<HourlySeries | null>(null);
  useEffect(() => {
    if (!isSimulating) return; // inutile en temps réel : la météo courante suffit
    let dead = false;
    const fields = 'weather_code,cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,visibility,precipitation,snowfall,precipitation_probability,temperature_2m,relative_humidity_2m,wind_speed_10m,surface_pressure';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${activeLat}&longitude=${activeLon}&hourly=${fields}&timezone=auto&timeformat=unixtime&past_days=1&forecast_days=2`;
    fetch(url)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (!dead) setHourlySeries(j?.hourly?.time ? (j.hourly as HourlySeries) : null); })
      .catch(() => { if (!dead) setHourlySeries(null); });
    return () => { dead = true; };
  }, [isSimulating, activeLat, activeLon]);

  // Météo de l'heure simulée : la météo réelle du lieu, remplacée par les valeurs prévues/observées de ce créneau horaire
  const bannerWeather = useMemo<CurrentWeather | null>(() => {
    if (!liveWeather) return null;
    if (!isSimulating || !hourlySeries) return liveWeather;
    const ms = activeDate.getTime();
    const idx = hourlySeries.time.findIndex((t) => t * 1000 <= ms && ms < t * 1000 + 3600_000);
    if (idx < 0) return liveWeather;
    const v = (k: string): number | null => {
      const x = hourlySeries[k]?.[idx];
      return typeof x === 'number' && Number.isFinite(x) ? x : null;
    };
    const cloud = v('cloud_cover');
    const precip = v('precipitation') ?? 0;
    const wmo = resolveHourlyWmo({
      rawHourlyWmo: v('weather_code') ?? 0,
      precipMm: precip,
      snowCm: v('snowfall') ?? 0,
      cloudCoverPct: cloud,
      popPct: v('precipitation_probability'),
    });
    return {
      ...liveWeather,
      conditionCode: wmoToOwm(wmo),
      tempC: v('temperature_2m') ?? liveWeather.tempC,
      humidity: v('relative_humidity_2m') ?? liveWeather.humidity,
      windKph: v('wind_speed_10m') ?? liveWeather.windKph,
      surfacePressureHpa: v('surface_pressure') ?? liveWeather.surfacePressureHpa,
      visibilityM: v('visibility') ?? liveWeather.visibilityM,
      cloudCoverPct: cloud ?? liveWeather.cloudCoverPct,
      cloudCoverLowPct: v('cloud_cover_low') ?? liveWeather.cloudCoverLowPct,
      cloudCoverMidPct: v('cloud_cover_mid') ?? liveWeather.cloudCoverMidPct,
      cloudCoverHighPct: v('cloud_cover_high') ?? liveWeather.cloudCoverHighPct,
      precipitationRateMmH: precip,
      precipitationProbabilityPct: v('precipitation_probability') ?? liveWeather.precipitationProbabilityPct,
    };
  }, [liveWeather, isSimulating, hourlySeries, activeDate]);

  // Calcul avec extension dynamique de la voûte céleste (ratio mobile 1470 × 675)
  const bannerState = useMemo(() => {
    return computeDynamicBannerState(
      lightXml,
      activeDate,
      activeLat,
      activeLon,
      bannerWeather,
      null,
      null,
      null,
      -175,
      675
    );
  }, [lightXml, activeDate, activeLat, activeLon, bannerWeather]);

  // Données de la Lune
  const moon = useMemo(() => {
    try {
      return getMoonView(activeDate, activeLat, activeLon);
    } catch {
      return null;
    }
  }, [activeDate, activeLat, activeLon]);

  const altitude = useMemo(
    () => getSunAltitude(activeDate, activeLat, activeLon),
    [activeDate, activeLat, activeLon]
  );
  const altIcon = getAltitudeIcon(altitude);
  const moonInfo = moon ? getMoonPhaseInfo(moon.fraction, moon.isWaxing, t.moonPhases) : null;

  // Graduation 24h dynamique calculée à partir des données astronomiques de wal-asr (source de vérité unique)
  // Alternance stricte sur deux rangées (haut/bas) pour supprimer tout chevauchement.
  const timeMarkers: Array<{ label: string; labelShort: string; minutes: number; isTop: boolean }> = useMemo(() => {
    if (!sunAstro) return [];

    const dawnMin = parseHM(sunAstro.twilights?.morning?.civil);
    const riseMin = parseHM(sunAstro.riseStr);
    const noonMin = parseHM(sunAstro.transitStr);
    const setMin = parseHM(sunAstro.setStr);
    const duskMin = parseHM(sunAstro.twilights?.evening?.civil);

    const markers: Array<{ label: string; labelShort: string; minutes: number; isTop: boolean }> = [
      {
        label: `00:00 (${t.night})`,
        labelShort: `00:00 ${t.night}`,
        minutes: 0,
        isTop: true,
      },
    ];

    if (dawnMin !== null && sunAstro.twilights?.morning?.civil) {
      markers.push({
        label: `${sunAstro.twilights.morning.civil} (${t.dawn})`,
        labelShort: `${sunAstro.twilights.morning.civil} ${t.dawn}`,
        minutes: dawnMin,
        isTop: false,
      });
    }

    if (riseMin !== null && sunAstro.riseStr) {
      markers.push({
        label: `${sunAstro.riseStr} (${t.sunrise})`,
        labelShort: `${sunAstro.riseStr} ${t.sunrise}`,
        minutes: riseMin,
        isTop: true,
      });
    }

    if (noonMin !== null && sunAstro.transitStr) {
      markers.push({
        label: `${sunAstro.transitStr} (${t.noon})`,
        labelShort: `${sunAstro.transitStr} ${t.noon}`,
        minutes: noonMin,
        isTop: false,
      });
    }

    if (setMin !== null && sunAstro.setStr) {
      markers.push({
        label: `${sunAstro.setStr} (${t.sunset})`,
        labelShort: `${sunAstro.setStr} ${t.sunset}`,
        minutes: setMin,
        isTop: true,
      });
    }

    if (duskMin !== null && sunAstro.twilights?.evening?.civil) {
      markers.push({
        label: `${sunAstro.twilights.evening.civil} (${t.dusk})`,
        labelShort: `${sunAstro.twilights.evening.civil} ${t.dusk}`,
        minutes: duskMin,
        isTop: false,
      });
    }

    markers.push({
      label: `24:00 (${t.night})`,
      labelShort: `24:00 ${t.night}`,
      minutes: 1440,
      isTop: true,
    });

    return markers;
  }, [sunAstro, t, parseHM]);

  // Formatage heure
  const formatTimeStr = (totalMin: number) => {
    if (totalMin >= 1440) return '24:00';
    const h = Math.floor(totalMin / 60);
    const m = Math.floor(totalMin % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  const currentDisplayTime = !mounted
    ? '--:--'
    : isSimulating
      ? formatTimeStr(simMinutes)
      : realTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: placeTz });

  const cleanXml = useMemo(() => {
    return bannerState.xml.replace(/<\?xml[\s\S]*?\?>/gi, '').trim();
  }, [bannerState.xml]);

  // Nom de la ville selon la langue
  const displayCityName = customCoord
    ? `${t.myLocation} (${customCoord.lat.toFixed(1)}°, ${customCoord.lon.toFixed(1)}°)`
    : locale === 'ar'
      ? city.nameAr
      : locale === 'en'
        ? city.nameEn
        : city.nameFr;

  const loc = locale === 'ar' ? 'ar-u-nu-arab' : locale;
  const dateLine = mounted
    ? new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: placeTz }).format(activeDate)
    : '';
  const hijri = mounted ? getAstronomicalHijriDate(activeDate) : null;
  const hijriLine = hijri ? (locale === 'ar' ? hijri.formattedAr : locale === 'en' ? hijri.formattedEn : hijri.formattedFr) : '';

  return (
    <section className={`sky-hero-section ${className}`}>
      <div className="wrap">
        {/* En-tête : Titre, Slogan et Boutons CTA du Hero */}
        {children && <div className="hero-intro">{children}</div>}

        {/* Carte Céleste Dynamique Centrée au ratio strict 1470 × 500 de l'application */}
        <div
          className="sky-banner-card"
          style={
            {
              backgroundColor: bannerState.skyTop,
              '--banner-text-primary': bannerState.cycleTheme.textPrimary,
              '--banner-text-secondary': bannerState.cycleTheme.textSecondary,
              '--banner-badge-bg': bannerState.cycleTheme.badgeBg,
              '--banner-badge-border': bannerState.cycleTheme.badgeBorder,
              '--banner-badge-text': bannerState.cycleTheme.badgeText,
              '--banner-badge-icon': bannerState.cycleTheme.badgeIcon,
            } as React.CSSProperties
          }
        >
          {/* Calque SVG céleste pur injecté (proportions 1470 × 500 conservées) */}
          <div
            className="sky-banner-svg-wrapper"
            aria-hidden="true"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: cleanXml }}
          />
          {mounted && <SkyBodyReadout date={activeDate} lat={activeLat} lon={activeLon} locale={locale ?? 'fr'} />}
        </div>

        {/* Ligne d'informations sous la bannière avec le CTA Simuler le ciel */}
        {showControls && (
          <div className="dash-bar" style={{ marginTop: 14 }}>
            <span style={{ fontSize: '0.98rem', color: 'var(--fg)' }}>
              {t.placeLabel} : <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>{displayCityName}</strong>{dateLine ? ` · ${dateLine}` : ''}{hijriLine ? ' · ' : ''}{hijriLine && <span style={{ color: 'var(--gold-ink)', fontWeight: 600 }}>{hijriLine}</span>}
            </span>
            <button
              type="button"
              className="btn btn-ghost dash-btn"
              onClick={() => setIsExpanded(!isExpanded)}
              aria-expanded={isExpanded}
            >
              <span aria-hidden="true">✦</span>
              <span>{isExpanded ? t.toggleHide : t.toggleSimulate}</span>
            </button>
          </div>
        )}

        {/* Panneau du simulateur interactif : placé PROPREMENT EN DESSOUS de la carte */}
        {showControls && isExpanded && (
          <div className="sky-simulator-panel" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <div className="simulator-header">
              <div className="simulator-title">
                <h3>{t.simTitle}</h3>
                <span className="badge-live">{isSimulating ? t.sim24Badge : t.liveBadge}</span>
              </div>
              <div className="simulator-actions">
                {isSimulating && (
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost live-snap-btn"
                    onClick={() => {
                      setIsSimulating(false);
                      const now = new Date();
                      setRealTime(now);
                      setSimMinutes(minutesOfDayAt(now));
                    }}
                  >
                    {t.backToLive}
                  </button>
                )}
                <button
                  type="button"
                  className="simulator-close-btn"
                  onClick={() => setIsExpanded(false)}
                  aria-label={t.closeSim}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* 1. Curseur de temps 24h sur toute la largeur */}
            <div className="sim-section sim-slider-section">
              <div className="sim-label-row">
                <label htmlFor="sim-time-slider">
                  {t.timeOfDay} <strong>{formatTimeStr(simMinutes)}</strong>
                </label>
                <span className="slider-hint">{t.sliderHint}</span>
              </div>
              <input
                id="sim-time-slider"
                type="range"
                min="0"
                max="1440"
                step="1"
                value={simMinutes}
                onChange={(e) => {
                  setIsSimulating(true);
                  setSimMinutes(Number(e.target.value));
                }}
                className="sky-time-range"
              />
              <div className="time-markers">
                {timeMarkers.map((m) => {
                  const pct = (m.minutes / 1440) * 100;
                  // Éviter le débordement aux extrémités (0% et 100%)
                  const translateX = pct <= 1 ? '0%' : pct >= 99 ? '-100%' : '-50%';
                  return (
                    <button
                      key={m.minutes}
                      type="button"
                      className={`time-marker-btn ${m.isTop ? 'row-top' : 'row-bottom'}`}
                      style={{ left: `${pct}%`, transform: `translateX(${translateX})` }}
                      onClick={() => { setIsSimulating(true); setSimMinutes(m.minutes); }}
                      title={m.label}
                    >
                      <span className="time-marker-tick" />
                      <span className="time-marker-label">{m.labelShort}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Choix du paysage (4 pilules aérées pleine largeur) */}
            <div className="sim-section sim-landscape-section">
              <label className="sim-section-label">{t.landscape}</label>
              <div className="theme-pills-grid">
                {HOME_BANNERS.map((b) => {
                  const title =
                    locale === 'ar' ? b.titleAr : locale === 'en' ? b.titleEn : b.titleFr;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      className={`theme-pill ${bannerId === b.id ? 'active' : ''}`}
                      onClick={() => setBannerId(b.id)}
                    >
                      {title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Lieu d'observation (sélecteur + bouton localisation côte à côte) */}
            <div className="sim-section sim-location-section">
              <div className="sim-location-header">
                <label htmlFor="sim-city-select" className="sim-section-label">
                  {t.observationPlace}
                </label>
              </div>
              <div className="sim-location-controls">
                <select
                  id="sim-city-select"
                  className="city-select"
                  value={customCoord ? '__custom__' : city.nameFr}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') return;
                    const found = POPULAR_CITIES.find((c) => c.nameFr === e.target.value);
                    if (found) {
                      setCity(found);
                      setCustomCoord(null);
                    }
                  }}
                >
                  {POPULAR_CITIES.map((c) => {
                    const name =
                      locale === 'ar' ? c.nameAr : locale === 'en' ? c.nameEn : c.nameFr;
                    return (
                      <option key={c.nameFr} value={c.nameFr}>
                        {name} ({c.lat >= 0 ? `${c.lat.toFixed(1)}°N` : `${(-c.lat).toFixed(1)}°S`}, {c.lon >= 0 ? `${c.lon.toFixed(1)}°E` : `${(-c.lon).toFixed(1)}°W`})
                      </option>
                    );
                  })}
                  {customCoord && (
                    <option value="__custom__">
                      {displayCityName}
                    </option>
                  )}
                </select>
                <button
                  type="button"
                  className="locate-mini-btn"
                  onClick={handleUseLocation}
                  disabled={isLocating}
                >
                  {isLocating ? t.locating : t.myLocation}
                </button>
              </div>
              <div className="place-coords-note">
                <span>
                  {activeLat >= 0 ? `${activeLat.toFixed(2)}°N` : `${(-activeLat).toFixed(2)}°S`}, {activeLon >= 0 ? `${activeLon.toFixed(2)}°E` : `${(-activeLon).toFixed(2)}°W`}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
