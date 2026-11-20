'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import {
  computeDynamicBannerState,
  type CurrentWeather,
} from '@/lib/dynamicBannerWeb';
import {
  HOME_BANNERS,
  getHomeBannerXml,
  type HomeBannerKey,
} from '@/shared/banners/bannersCatalog';
import { getMoonView } from '@/shared/moonDisplay';

export type SupportedLocale = 'fr' | 'en' | 'ar';

export interface CityPreset {
  nameFr: string;
  nameEn: string;
  nameAr: string;
  lat: number;
  lon: number;
}

export const POPULAR_CITIES: CityPreset[] = [
  { nameFr: 'Dakar', nameEn: 'Dakar', nameAr: 'دكار', lat: 14.7167, lon: -17.4677 },
  { nameFr: 'La Mecque (Makkah)', nameEn: 'Makkah', nameAr: 'مكة المكرمة', lat: 21.4225, lon: 39.8262 },
  { nameFr: 'Médine (Madinah)', nameEn: 'Madinah', nameAr: 'المدينة المنورة', lat: 24.4672, lon: 39.6111 },
  { nameFr: 'Casablanca', nameEn: 'Casablanca', nameAr: 'الدار البيضاء', lat: 33.5731, lon: -7.5898 },
  { nameFr: 'Le Caire', nameEn: 'Cairo', nameAr: 'القاهرة', lat: 30.0444, lon: 31.2357 },
  { nameFr: 'Paris', nameEn: 'Paris', nameAr: 'باريس', lat: 48.8566, lon: 2.3522 },
  { nameFr: 'Istanbul', nameEn: 'Istanbul', nameAr: 'إسطنبول', lat: 41.0082, lon: 28.9784 },
  { nameFr: 'Alger', nameEn: 'Algiers', nameAr: 'الجزائر', lat: 36.7538, lon: 3.0588 },
  { nameFr: 'Tunis', nameEn: 'Tunis', nameAr: 'تونس', lat: 36.8065, lon: 10.1815 },
  { nameFr: 'Dubaï', nameEn: 'Dubai', nameAr: 'دبي', lat: 25.2048, lon: 55.2708 },
  { nameFr: 'Jakarta', nameEn: 'Jakarta', nameAr: 'جاكرتا', lat: -6.2088, lon: 106.8456 },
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
    dawn: '05h (Aube)',
    sunrise: '07h (Lever)',
    noon: '13h (Zénith)',
    sunset: '19h (Coucher)',
    dusk: '21h (Crépuscule)',
    night: '00h (Nuit)',
    landscape: 'Paysage :',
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
    dawn: '05h (Dawn)',
    sunrise: '07h (Sunrise)',
    noon: '13h (Noon)',
    sunset: '19h (Sunset)',
    dusk: '21h (Dusk)',
    night: '00h (Night)',
    landscape: 'Landscape:',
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
    dawn: '05:00 (الفجر)',
    sunrise: '07:00 (الشروق)',
    noon: '13:00 (الظهر)',
    sunset: '19:00 (الغروب)',
    dusk: '21:00 (الشفق)',
    night: '00:00 (الليل)',
    landscape: 'المشهد :',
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
    setSimMinutes(now.getHours() * 60 + now.getMinutes());
  }, []);

  // Tick chaque seconde
  useEffect(() => {
    if (!mounted || isSimulating) return;
    const tick = () => {
      const now = new Date();
      setRealTime(now);
      setSimMinutes(now.getHours() * 60 + now.getMinutes());
    };
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [mounted, isSimulating]);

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

  // Calcul de la date active
  const activeDate = useMemo(() => {
    if (!isSimulating) return realTime;
    const d = new Date(realTime);
    const h = Math.floor(simMinutes / 60);
    const m = Math.floor(simMinutes % 60);
    d.setHours(h, m, 0, 0);
    return d;
  }, [isSimulating, realTime, simMinutes]);

  // XML source du thème
  const lightXml = useMemo(() => getHomeBannerXml(bannerId), [bannerId]);

  // Calcul avec extension dynamique de la voûte céleste (ratio mobile 1470 × 675)
  const bannerState = useMemo(() => {
    return computeDynamicBannerState(
      lightXml,
      activeDate,
      activeLat,
      activeLon,
      null,
      null,
      -175,
      675
    );
  }, [lightXml, activeDate, activeLat, activeLon]);

  // Données de la Lune
  const moon = useMemo(() => {
    try {
      return getMoonView(activeDate, activeLat, activeLon);
    } catch {
      return null;
    }
  }, [activeDate, activeLat, activeLon]);

  const altIcon = getAltitudeIcon(bannerState.altitude);
  const moonInfo = moon ? getMoonPhaseInfo(moon.fraction, moon.isWaxing, t.moonPhases) : null;

  // Formatage heure
  const formatTimeStr = (totalMin: number) => {
    const h = Math.floor(totalMin / 60);
    const m = Math.floor(totalMin % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  const currentDisplayTime = !mounted
    ? '--:--'
    : isSimulating
      ? formatTimeStr(simMinutes)
      : realTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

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

          {/* Barre de badges télémétriques discrets sur la carte */}
          <div className="sky-card-telemetry">
            {/* Badge Altitude Soleil : uniquement icône + valeur numérique, sans libellé */}
            <span
              className="sky-telemetry-pill"
              title={bannerState.altitude >= 0 ? `+${bannerState.altitude.toFixed(1)}°` : `${bannerState.altitude.toFixed(1)}°`}
              suppressHydrationWarning
            >
              <span>{altIcon}</span>
              <strong suppressHydrationWarning>
                {bannerState.altitude >= 0
                  ? `+${bannerState.altitude.toFixed(1)}°`
                  : `${bannerState.altitude.toFixed(1)}°`}
              </strong>
            </span>

            {moonInfo && (
              <span
                className="sky-telemetry-pill"
                title={`${moonInfo.name}: ${(moon!.fraction * 100).toFixed(0)}%`}
                suppressHydrationWarning
              >
                <span>{moonInfo.icon}</span>
                <span suppressHydrationWarning>{moonInfo.name}</span>
                <strong suppressHydrationWarning>{Math.round(moon!.fraction * 100)}%</strong>
              </span>
            )}

            <span className="sky-telemetry-pill city-pill" suppressHydrationWarning>
              <span>📍</span>
              <span suppressHydrationWarning>{displayCityName}</span>
              <small suppressHydrationWarning>({currentDisplayTime})</small>
            </span>

            {showControls && (
              <button
                type="button"
                className={`sky-telemetry-toggle-btn ${isExpanded ? 'active' : ''}`}
                onClick={() => setIsExpanded(!isExpanded)}
                aria-expanded={isExpanded}
                aria-label={isExpanded ? t.toggleHide : t.toggleSimulate}
              >
                <span>✦</span>
                <span>{isExpanded ? t.toggleHide : t.toggleSimulate}</span>
              </button>
            )}
          </div>
        </div>

        {/* Panneau du simulateur interactif : placé PROPREMENT EN DESSOUS de la carte */}
        {showControls && isExpanded && (
          <div className="sky-simulator-panel" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <div className="simulator-header">
              <div className="simulator-title">
                <span className="simulator-icon">🌌</span>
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
                      setSimMinutes(now.getHours() * 60 + now.getMinutes());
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
                max="1439"
                step="5"
                value={simMinutes}
                onChange={(e) => {
                  setIsSimulating(true);
                  setSimMinutes(Number(e.target.value));
                }}
                className="sky-time-range"
              />
              <div className="time-markers">
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(5 * 60); }}>{t.dawn}</button>
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(7 * 60); }}>{t.sunrise}</button>
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(13 * 60); }}>{t.noon}</button>
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(19 * 60); }}>{t.sunset}</button>
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(21 * 60); }}>{t.dusk}</button>
                <button type="button" onClick={() => { setIsSimulating(true); setSimMinutes(0); }}>{t.night}</button>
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
