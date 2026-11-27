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
import { formatTemperature, type CurrentWeather } from '@/shared/weatherService';
import { WeatherLottieIcon } from '@/components/WeatherLottieIcon';
import Icon from './Icon';
import { OBSERVATORY_TXT } from '@/i18n/uaq';


export default function KaabaObservatory({
  locale,
  weather,
  datum,
  coords,
}: {
  locale: Locale;
  weather: CurrentWeather | null;
  datum?: string;
  coords?: string;
}) {
  const t = OBSERVATORY_TXT[locale];
  const rtl = locale === 'ar';
  const dg = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // L'horloge bat chaque seconde, mais les éphémérides (coûteuses) ne se recalculent que toutes les 30 s.
  const calcBucket = now ? Math.floor(now.getTime() / 30000) : null;
  const calcNow = useMemo(() => (calcBucket === null ? null : new Date(calcBucket * 30000)), [calcBucket]);

  const ephem = useMemo(() => {
    if (!calcNow) return null;
    const ctx: WeatherAtmosphericContext | undefined = weather && !weather.isSimulated ? {
      cloudCoverPct: weather.cloudCoverPct, tempC: weather.tempC, humidityPct: weather.humidity, pressureHpa: weather.surfacePressureHpa,
      visibilityM: weather.visibilityM, aerosolOpticalDepth: weather.aerosolOpticalDepth, dustUgM3: weather.dustUgM3, isSimulated: weather.isSimulated,
      temp850hPaC: weather.temp850hPaC, temp500hPaC: weather.temp500hPaC, temp200hPaC: weather.temp200hPaC,
      windSpeed200hPaKmh: weather.windSpeed200hPaKmh, windKph: weather.windKph,
    } : undefined;
    return calculateEphemeris(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, calcNow, ctx, 180, locale, 'Asia/Riyadh');
  }, [calcNow, weather, locale]);

  const astro = useMemo(() => {
    if (!calcNow) return null;
    const obs = new Astronomy.Observer(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, KAABA_COORDINATES.elevation);
    const sunEq = Astronomy.Equator(Astronomy.Body.Sun, calcNow, obs, true, true);
    const moonEq = Astronomy.Equator(Astronomy.Body.Moon, calcNow, obs, true, true);
    const sunHor = Astronomy.Horizon(calcNow, obs, sunEq.ra, sunEq.dec, 'normal');
    const moonHor = Astronomy.Horizon(calcNow, obs, moonEq.ra, moonEq.dec, 'normal');
    const phase = Astronomy.MoonPhase(calcNow);
    return {
      sunAlt: sunHor.altitude, moonAlt: moonHor.altitude,
      moonIllum: ((1 - Math.cos((phase * Math.PI) / 180)) / 2) * 100,
    };
  }, [calcNow]);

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
      <div className="uaq-row" style={{ alignItems: 'center' }}>
        {datum && (
          <div>
            <div className="uaq-ref">{datum}</div>
            {coords && <div className="uaq-muted uaq-small ltr">{coords}</div>}
          </div>
        )}
        <span className="uaq-pill"><Icon name="clock" size={12} /><b className="ltr">{rtl ? toArabicDigits(clock) : clock}</b></span>
      </div>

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
