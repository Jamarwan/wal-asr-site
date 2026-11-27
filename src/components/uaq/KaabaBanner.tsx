'use client';
import { useEffect, useMemo, useState } from 'react';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';
import { BANNER_BG5_SVG_LIGHT } from '@/shared/banners/bannerBg5Svg';
import type { CurrentWeather } from '@/shared/weatherService';
import type { Locale } from '@/i18n/config';
import DashboardBanner from '@/components/dashboard/DashboardBanner';

const LIVE = { fr: 'Direct', en: 'Live', ar: 'مباشر' } as const;

/**
 * Bannière de la Kaaba (même moteur que celle du tableau de bord).
 * - sans `simulation` : heure réelle et météo réelle de La Mecque ;
 * - avec `simulation` : ciel figé à l'instant précis de l'événement du 29ᵉ jour, sans météo (état du ciel inconnu à cette date).
 * Les lectures Soleil (haut gauche) et Lune (haut droit) suivent la même heure.
 */
export default function KaabaBanner({
  locale, weather, simulation, onLive,
}: {
  locale: Locale;
  weather: CurrentWeather | null;
  simulation: { date: Date; title: string; subtitle: string } | null;
  onLive: () => void;
}) {
  const [tick, setTick] = useState<number | null>(null);
  useEffect(() => {
    setTick(Date.now());
    const id = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // Le ciel se recalcule toutes les 30 s en direct ; la lecture Soleil/Lune suit la seconde.
  // Identité stable par tranche de 30 s : sinon la bannière entière serait recalculée à chaque seconde.
  const bucket = tick === null ? null : Math.floor(tick / 30000);
  const skyNow = useMemo(() => (bucket === null ? null : new Date(bucket * 30000)), [bucket]);
  const liveNow = useMemo(() => (tick === null ? null : new Date(tick)), [tick]);
  const now = simulation ? simulation.date : skyNow;
  if (!now) return <div className="uaq-banner-ph" aria-busy="true" />;

  return (
    <DashboardBanner
      zenith
      now={now}
      liveNow={simulation ? simulation.date : liveNow ?? now}
      locale={locale}
      lat={KAABA_COORDINATES.latitude}
      lon={KAABA_COORDINATES.longitude}
      weather={simulation ? null : weather}
      xml={BANNER_BG5_SVG_LIGHT}
      markMoon={!!simulation}
    >
      {simulation && (
        <div className="uaq-simtag">
          <b>{simulation.title}</b>
          <span>{simulation.subtitle}</span>
          <button type="button" onClick={onLive}>{LIVE[locale]}</button>
        </div>
      )}
    </DashboardBanner>
  );
}
