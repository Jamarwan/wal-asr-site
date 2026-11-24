'use client';
import { useEffect, useMemo, useState } from 'react';
import * as Astronomy from 'astronomy-engine';
import type { Locale } from '@/i18n/config';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';
import { toArabicDigits, getWeatherConditionDesc } from '@/shared/i18n/translations';
import {
  calculateEphemeris,
  getSkyConditionRatingLabel,
  getSkyConditionSummary,
  getTransparencyLabel,
  type WeatherAtmosphericContext,
} from '@/shared/ephemeris';
import { fetchCurrentWeather, formatTemperature, type CurrentWeather } from '@/shared/weatherService';
import { BANNER_BG5_SVG_LIGHT } from '@/shared/banners/bannerBg5Svg';
import DashboardBanner from '@/components/dashboard/DashboardBanner';
import { WeatherLottieIcon } from '@/components/WeatherLottieIcon';
import Icon from './Icon';

const L = {
  fr: { solar: 'Zénith Solaire', lunar: 'Zénith Lunaire', alt: 'Alt', lit: 'éclairé', clouds: 'Nuages', cloudMass: 'Masse nuageuse', feels: 'Ressenti', today: 'Auj.', stale: 'Données anciennes', obs: 'Conditions d’observation', refraction: 'Réfraction', transparency: 'Transparence', moonAir: 'Masse Lune', kmh: 'km/h', km: 'km', hpa: 'hPa', note: 'Estimation basée sur les données météo et un modèle, pas une mesure directe du ciel.', weatherOff: 'Météo de La Mecque indisponible pour le moment.' },
  en: { solar: 'Solar Zenith', lunar: 'Lunar Zenith', alt: 'Alt', lit: 'illuminated', clouds: 'Clouds', cloudMass: 'Cloud Cover', feels: 'Feels like', today: 'Today', stale: 'Outdated data', obs: 'Observing conditions', refraction: 'Refraction', transparency: 'Transparency', moonAir: 'Moon airmass', kmh: 'km/h', km: 'km', hpa: 'hPa', note: 'Estimate based on weather data and a model, not a direct measurement of the sky.', weatherOff: 'Mecca weather is unavailable right now.' },
  ar: { solar: 'السمت الشمسي', lunar: 'السمت القمري', alt: 'الارتفاع', lit: 'مضاء', clouds: 'سحب', cloudMass: 'الكتلة السحابية', feels: 'المحسوسة', today: 'اليوم', stale: 'بيانات قديمة', obs: 'ظروف الرصد', refraction: 'الانكسار', transparency: 'الشفافية', moonAir: 'كتلة القمر', kmh: 'كم/س', km: 'كم', hpa: 'هـ.ب', note: 'تقدير يستند إلى بيانات الطقس ونموذج، وليس قياسًا مباشرًا للسماء.', weatherOff: 'طقس مكة غير متاح حاليًا.' },
} as const;

/** Latitude / longitude en degrés et minutes (rend « 21°25' N »). */
function formatCoord(deg: number, isLat: boolean, rtl: boolean): string {
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const m = Math.round((abs - d) * 60);
  const card = isLat ? (deg >= 0 ? (rtl ? 'ش' : 'N') : (rtl ? 'ج' : 'S')) : (deg >= 0 ? (rtl ? 'ق' : 'E') : (rtl ? 'غ' : 'W'));
  const str = `${d}°${String(m).padStart(2, '0')}' ${card}`;
  return rtl ? toArabicDigits(str) : str;
}

export default function KaabaObservatory({ locale }: { locale: Locale }) {
  const t = L[locale];
  const rtl = locale === 'ar';
  const dg = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const w = await fetchCurrentWeather(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, 'Makkah', { isolatedCache: true });
        if (alive) setWeather(w && !w.isSimulated ? w : null);
      } catch { /* hors ligne : repli astronomique */ }
    };
    load();
    const id = setInterval(load, 10 * 60 * 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  // La bannière se recalcule toutes les 30 s (ciel et lumière varient lentement).
  const bannerNow = useMemo(() => (now ? new Date(Math.floor(now.getTime() / 30000) * 30000) : null), [now]);

  const ephem = useMemo(() => {
    if (!now) return null;
    const ctx: WeatherAtmosphericContext | undefined = weather && !weather.isSimulated ? {
      cloudCoverPct: weather.cloudCoverPct, tempC: weather.tempC, humidityPct: weather.humidity, pressureHpa: weather.surfacePressureHpa,
      visibilityM: weather.visibilityM, aerosolOpticalDepth: weather.aerosolOpticalDepth, dustUgM3: weather.dustUgM3, isSimulated: weather.isSimulated,
      temp850hPaC: weather.temp850hPaC, temp500hPaC: weather.temp500hPaC, temp200hPaC: weather.temp200hPaC,
      windSpeed200hPaKmh: weather.windSpeed200hPaKmh, windKph: weather.windKph,
    } : undefined;
    return calculateEphemeris(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, now, ctx, 180, locale, 'Asia/Riyadh');
  }, [now, weather, locale]);

  const astro = useMemo(() => {
    if (!now) return null;
    const obs = new Astronomy.Observer(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, KAABA_COORDINATES.elevation);
    const sunEq = Astronomy.Equator(Astronomy.Body.Sun, now, obs, true, true);
    const moonEq = Astronomy.Equator(Astronomy.Body.Moon, now, obs, true, true);
    const gmstH = Astronomy.SiderealTime(now);
    const lng = (ra: number) => ((ra * 15 - gmstH * 15 + 540) % 360) - 180;
    const sunHor = Astronomy.Horizon(now, obs, sunEq.ra, sunEq.dec, 'normal');
    const moonHor = Astronomy.Horizon(now, obs, moonEq.ra, moonEq.dec, 'normal');
    const phase = Astronomy.MoonPhase(now);
    return {
      sunLat: sunEq.dec, sunLng: lng(sunEq.ra), moonLat: moonEq.dec, moonLng: lng(moonEq.ra),
      sunAlt: sunHor.altitude, moonAlt: moonHor.altitude,
      moonIllum: ((1 - Math.cos((phase * Math.PI) / 180)) / 2) * 100,
    };
  }, [now]);

  const clock = useMemo(() => {
    if (!now) return '--:--:-- UTC+3';
    const s = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now);
    return `${s} UTC+3`;
  }, [now]);

  const temp = (c: number) => dg(formatTemperature(c, 'C'));
  const day0 = weather?.daily?.[0];
  const minMax = day0 && Number.isFinite(day0.minTempC) && Number.isFinite(day0.maxTempC)
    ? `${t.today} ${temp(Math.round(Math.min(day0.minTempC, day0.maxTempC)))} / ${temp(Math.round(Math.max(day0.minTempC, day0.maxTempC)))}`
    : null;

  const sky = ephem?.skyConditions;
  const rating = sky?.rating;
  const ratingCls = rating === 'excellent' ? 'is-excellent' : rating === 'good' ? 'is-good' : rating === 'fair' ? 'is-fair' : 'is-poor';
  const moonSeen = !!ephem && !!astro && ephem.moonAirmass < 35 && astro.moonAlt > -1;

  return (
    <div className="uaq-obs">
      <div className="uaq-row">
        <span className="uaq-pill"><Icon name="clock" size={12} /><b className="ltr">{rtl ? toArabicDigits(clock) : clock}</b></span>
      </div>

      {bannerNow && (
        <div className="uaq-banner">
          <DashboardBanner now={bannerNow} lat={KAABA_COORDINATES.latitude} lon={KAABA_COORDINATES.longitude} weather={weather} xml={BANNER_BG5_SVG_LIGHT} />
        </div>
      )}

      {astro && (
        <div className="uaq-tiles">
          <div className="uaq-tile">
            <div className="uaq-tile-title"><i className="uaq-dot" style={{ background: '#f59e0b' }} />{t.solar}</div>
            <div className="uaq-coord ltr">{formatCoord(astro.sunLat, true, rtl)}</div>
            <div className="uaq-coord ltr">{formatCoord(astro.sunLng, false, rtl)}</div>
            <div className="uaq-hl uaq-gold">{t.alt}: {dg(astro.sunAlt.toFixed(1))}°</div>
          </div>
          <div className="uaq-tile">
            <div className="uaq-tile-title"><i className="uaq-dot" style={{ background: '#94a3b8' }} />{t.lunar}</div>
            <div className="uaq-coord ltr">{formatCoord(astro.moonLat, true, rtl)}</div>
            <div className="uaq-coord ltr">{formatCoord(astro.moonLng, false, rtl)}</div>
            <div className="uaq-hl uaq-cyan">{dg(Math.round(astro.moonIllum))}% {t.lit}</div>
          </div>
        </div>
      )}

      <div className="uaq-card gold-border-card">
        {weather ? (
          <>
            <div className="uaq-hero">
              <div>
                <div className="uaq-temp-row">
                  <span className="uaq-temp ltr">{temp(weather.tempC)}</span>
                  <div className="uaq-desc">
                    <span className="uaq-cyan">
                      {getWeatherConditionDesc(weather.description || weather.conditionCode, locale, weather.isDay)}
                      {weather.isStale ? ` · ${t.stale}` : ''}
                    </span>
                    <span className="uaq-muted">{t.feels} {temp(weather.feelsLikeC)}</span>
                    {minMax && <span className="uaq-muted">{minMax}</span>}
                  </div>
                </div>
              </div>
              <WeatherLottieIcon conditionCode={weather.conditionCode} isDay={weather.isDay} size={96} loop />
            </div>
            <div className="uaq-metrics">
              <span className="uaq-m"><Icon name="droplet" size={11} />{dg(weather.humidity)}%</span>
              <span className="uaq-m"><Icon name="wind" size={11} />{dg(weather.windKph)} {t.kmh}</span>
              {(weather.visibilityM ?? 25000) > 0 && <span className="uaq-m"><Icon name="eye" size={11} />{dg(Math.round((weather.visibilityM || 25000) / 1000))} {t.km}</span>}
              {weather.surfacePressureHpa != null && <span className="uaq-m"><Icon name="gauge" size={11} />{dg(Math.round(weather.surfacePressureHpa))} {t.hpa}</span>}
              {weather.precipitationProbabilityPct > 0
                ? <span className="uaq-m"><Icon name="umbrella" size={11} />{dg(weather.precipitationProbabilityPct)}%</span>
                : weather.cloudCoverPct != null
                  ? <span className="uaq-m"><Icon name="cloud" size={11} />{dg(weather.cloudCoverPct)}%</span>
                  : null}
            </div>
            <hr className="uaq-hr" />
          </>
        ) : (
          <p className="uaq-muted uaq-small">{t.weatherOff}</p>
        )}

        {sky && ephem && astro && (
          <>
            <div className="uaq-obs-head">
              <div>
                <div className="uaq-obs-title"><i className={`uaq-rate ${ratingCls}`} />{t.obs}</div>
                <p className="uaq-muted uaq-small">{getSkyConditionSummary(sky.score, locale, sky)}</p>
              </div>
              <span className="uaq-badge">{getSkyConditionRatingLabel(sky.rating, locale)}</span>
            </div>
            <div className="uaq-skygrid">
              <div className="uaq-sky">
                <span className="uaq-sky-l"><Icon name="activity" size={11} />{t.refraction}</span>
                <b className="ltr">{dg(ephem.horizonRefractionArcmin.toFixed(1))}'</b>
              </div>
              <div className="uaq-sky">
                <span className="uaq-sky-l"><Icon name={moonSeen ? 'layers' : 'eye'} size={11} />{moonSeen ? t.moonAir : t.transparency}</span>
                <b>{moonSeen ? `${dg(ephem.moonAirmass.toFixed(1))}X` : getTransparencyLabel(sky.transparency || '', locale)}</b>
              </div>
              <div className="uaq-sky">
                <span className="uaq-sky-l"><Icon name="sparkles" size={11} />Seeing</span>
                <b className="ltr">~{dg(sky.seeingArcsec.toFixed(1))}&quot;</b>
              </div>
            </div>
            <p className="uaq-muted uaq-tiny">{t.note}</p>
          </>
        )}
      </div>
    </div>
  );
}
