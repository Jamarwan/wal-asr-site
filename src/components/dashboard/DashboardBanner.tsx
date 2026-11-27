'use client';
import { useMemo } from 'react';
import { computeDynamicBannerState } from '@/shared/DynamicBanner';
import { computeSkyBodies, skyTopForViewBox } from '@/shared/skyBodies';
import type { CurrentWeather } from '@/shared/weatherService';
import SkyBodyReadout from '@/components/SkyBodyReadout';
import type { Locale } from '@/i18n/config';
import { getHomeBannerXml, type HomeBannerKey } from '@/shared/banners/bannersCatalog';

/** Fenêtre d'affichage de la bannière (origine verticale et hauteur du viewBox). */
const BANNER_VIEW_Y = -175;

/**
 * Bannière du tableau de bord : exactement le moteur et le rendu de DynamicSkyBanner
 * (même SVG, même fenêtre 1470 × 675, mêmes classes CSS), mais pilotée par le lieu du tableau de bord
 * et par la météo réelle.
 */
/** Viseur « électronique » posé sur la Lune : coins de cadrage, anneau rotatif, croix, étiquette numérique (hauteur / azimut). */
function buildMoonReticle(m: { x: number; y: number; alt: number; az: number; screenRadius: number }, name: string): string {
  const C = '#19ffa3';
  const D = '#03140d';
  const r = Math.max(26, m.screenRadius + 12);
  const S = r + 10; // demi-côté des coins de cadrage
  const k = 11; // longueur des coins
  const corners =
    `M${-S},${-S + k} V${-S} H${-S + k} M${S - k},${-S} H${S} V${-S + k} ` +
    `M${S},${S - k} V${S} H${S - k} M${-S + k},${S} H${-S} V${S - k}`;
  const cross = `M0,${-S - 16} V${-S - 3} M0,${S + 3} V${S + 16} M${-S - 16},0 H${-S - 3} M${S + 3},0 H${S + 16}`;
  const alt = `${m.alt >= 0 ? '+' : '-'}${Math.abs(m.alt).toFixed(2)}`;
  const text = `${name} \u00B7 ALT ${alt}\u00B0  AZ ${m.az.toFixed(1)}\u00B0`;
  const w = 8.9 * text.length + 18;
  const left = m.x > 1150;
  const lx = left ? -S - 22 - w : S + 22;
  const ly = -S - 30;
  const lead = left ? `M${-S},${-S} L${-S - 22},${ly + 13} H${-S - 22}` : `M${S},${-S} L${S + 22},${ly + 13} H${S + 22}`;
  return (
    `<g transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})" pointer-events="none" aria-hidden="true">` +
    `<defs><filter id="uaqGlow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>` +
    // halo sombre : garde le viseur lisible sur un ciel clair
    `<g fill="none" stroke="${D}" stroke-opacity=".55" stroke-width="6" stroke-linecap="square">` +
    `<circle r="${r}"/><path d="${corners}"/><path d="${cross}"/></g>` +
    `<g fill="none" stroke="${C}" filter="url(#uaqGlow)">` +
    `<circle r="${r + 6}" stroke-width="1.4" stroke-dasharray="2 7" stroke-opacity=".85">` +
    `<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/></circle>` +
    `<circle r="${r}" stroke-width="1.6" stroke-opacity=".95"/>` +
    `<path d="${corners}" stroke-width="3" stroke-linecap="square"/>` +
    `<path d="${cross}" stroke-width="2" stroke-linecap="square"/>` +
    `<path d="${lead}" stroke-width="1.4" stroke-opacity=".9"/>` +
    `</g>` +
    `<g transform="translate(${lx.toFixed(1)} ${ly})">` +
    `<rect width="${w.toFixed(1)}" height="26" rx="3" fill="${D}" fill-opacity=".78" stroke="${C}" stroke-width="1.2"/>` +
    `<text x="9" y="18" fill="${C}" font-size="15" font-weight="700" letter-spacing=".4" font-family="ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">${text}</text>` +
    `</g></g>`
  );
}

export default function DashboardBanner({
  now, lat, lon, weather, bannerId = 'bg-1', children, liveNow, locale, xml, markMoon, zenith,
}: {
  xml?: string; /** Pose une cible sur la Lune (simulations) */ markMoon?: boolean; /** Ajoute le zénith (point sub-solaire/lunaire) et le % éclairé aux cartes Soleil/Lune */ zenith?: boolean; now: Date; liveNow?: Date; locale?: Locale; lat: number; lon: number; weather: CurrentWeather | null; bannerId?: HomeBannerKey; children?: React.ReactNode;
}) {
  const lightXml = useMemo(() => xml ?? getHomeBannerXml(bannerId), [xml, bannerId]);
  const state = useMemo(
    () => computeDynamicBannerState(lightXml, now, lat, lon, weather, null, null, null, BANNER_VIEW_Y, 675),
    [lightXml, now, lat, lon, weather],
  );
  const cleanXml = useMemo(() => {
    let out = state.xml.replace(/<\?xml[\s\S]*?\?>/gi, '').trim();
    if (markMoon) {
      // Cible sur la Lune : même repère que le moteur (injectée dans le SVG, donc toujours alignée sur l'astre).
      try {
        const m = computeSkyBodies(now, lat, lon, skyTopForViewBox(BANNER_VIEW_Y)).moon;
        if (m.alt > -1) {
          out = out.replace(/<\/svg>\s*$/i, `${buildMoonReticle(m, locale === 'en' ? 'MOON' : locale === 'ar' ? 'القمر' : 'LUNE')}</svg>`);
        }
      } catch { /* sans cible */ }
    }
    return out;
  }, [state.xml, markMoon, now, lat, lon, locale]);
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
      {locale && <SkyBodyReadout date={liveNow ?? now} lat={lat} lon={lon} locale={locale} zenith={zenith} />}
      {children}
    </div>
  );
}
