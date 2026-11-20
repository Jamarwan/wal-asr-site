'use client';
import { useMemo } from 'react';
import { computeDynamicBannerState, type CurrentWeather } from '@/lib/dynamicBannerWeb';
import { getHomeBannerXml, type HomeBannerKey } from '@/shared/banners/bannersCatalog';

/**
 * Bannière du tableau de bord : exactement le moteur et le rendu de DynamicSkyBanner
 * (même SVG, même fenêtre 1470 × 675, mêmes classes CSS), mais pilotée par le lieu du tableau de bord
 * et par la météo réelle.
 */
export default function DashboardBanner({
  now, lat, lon, weather, bannerId = 'bg-4', children,
}: {
  now: Date; lat: number; lon: number; weather: (CurrentWeather & { humidity?: number }) | null; bannerId?: HomeBannerKey; children?: React.ReactNode;
}) {
  const lightXml = useMemo(() => getHomeBannerXml(bannerId), [bannerId]);
  const engineWeather = useMemo<CurrentWeather | null>(
    () => (weather ? { ...weather, relativeHumidityPct: weather.relativeHumidityPct ?? weather.humidity } : null),
    [weather],
  );
  const state = useMemo(
    () => computeDynamicBannerState(lightXml, now, lat, lon, engineWeather, null, -175, 675),
    [lightXml, now, lat, lon, engineWeather],
  );
  const cleanXml = useMemo(() => state.xml.replace(/<\?xml[\s\S]*?\?>/gi, '').trim(), [state.xml]);
  const t = state.cycleTheme;
  return (
    <div
      className="sky-banner-card"
      style={{
        backgroundColor: state.skyTop,
        '--banner-text-primary': t.textPrimary,
        '--banner-text-secondary': t.textSecondary,
        '--banner-badge-bg': t.badgeBg,
        '--banner-badge-border': t.badgeBorder,
        '--banner-badge-text': t.badgeText,
        '--banner-badge-icon': t.badgeIcon,
      } as React.CSSProperties}
    >
      <div className="sky-banner-svg-wrapper" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: cleanXml }} />
      <div className="sky-card-telemetry">{children}</div>
    </div>
  );
}
