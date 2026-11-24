'use client';
import { useMemo } from 'react';
import { computeDynamicBannerState } from '@/shared/DynamicBanner';
import type { CurrentWeather } from '@/shared/weatherService';
import SkyBodyReadout from '@/components/SkyBodyReadout';
import type { Locale } from '@/i18n/config';
import { getHomeBannerXml, type HomeBannerKey } from '@/shared/banners/bannersCatalog';

/**
 * Bannière du tableau de bord : exactement le moteur et le rendu de DynamicSkyBanner
 * (même SVG, même fenêtre 1470 × 675, mêmes classes CSS), mais pilotée par le lieu du tableau de bord
 * et par la météo réelle.
 */
export default function DashboardBanner({
  now, lat, lon, weather, bannerId = 'bg-1', children, liveNow, locale, xml, hideReadout,
}: {
  xml?: string; hideReadout?: boolean; now: Date; liveNow?: Date; locale?: Locale; lat: number; lon: number; weather: CurrentWeather | null; bannerId?: HomeBannerKey; children?: React.ReactNode;
}) {
  const lightXml = useMemo(() => xml ?? getHomeBannerXml(bannerId), [xml, bannerId]);
  const state = useMemo(
    () => computeDynamicBannerState(lightXml, now, lat, lon, weather, null, null, null, -175, 675),
    [lightXml, now, lat, lon, weather],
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
      {locale && !hideReadout && <SkyBodyReadout date={liveNow ?? now} lat={lat} lon={lon} locale={locale} />}
      {children}
    </div>
  );
}
