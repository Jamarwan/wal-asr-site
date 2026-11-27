'use client';
import { useMemo } from 'react';
import * as Astronomy from 'astronomy-engine';
import type { Locale } from '@/i18n/config';
import { toArabicDigits } from '@/shared/i18n/translations';
import { calculateCrescentVisibility } from '@/shared/crescentVisibility';
import { getMoonView } from '@/shared/moonDisplay';

const L = {
  fr: { title: 'Le ciel au meilleur instant', alt: 'Hauteur', az: 'Azimut', below: 'sous l’horizon', sun: 'Soleil', moon: 'Lune', west: 'Ouest', cap: 'Photo réelle de la Lune (NASA SVS) à cette phase, orientée comme vue depuis ce lieu. Taille agrandie ; positions du Soleil et de la Lune à l’échelle.' },
  en: { title: 'The sky at best time', alt: 'Altitude', az: 'Azimuth', below: 'below horizon', sun: 'Sun', moon: 'Moon', west: 'West', cap: 'Real photo of the Moon (NASA SVS) at this phase, oriented as seen from this place. Disc enlarged; Sun and Moon positions to scale.' },
  ar: { title: 'السماء في أفضل لحظة', alt: 'الارتفاع', az: 'السمت', below: 'تحت الأفق', sun: 'الشمس', moon: 'القمر', west: 'غرب', cap: 'صورة حقيقية للقمر (ناسا SVS) في هذه المرحلة، بالاتجاه الذي يُرى من هذا المكان. القرص مكبَّر؛ مواضع الشمس والقمر بمقياس حقيقي.' },
} as const;

const PX_PER_DEG = 9;
const HORIZON = 210;

/** Ciel du soir à l'instant de meilleure visibilité : Soleil (lueur) et photo NASA de la Lune, positions réelles. */
export default function CrescentSkyView({ locale, date, lat, lon, elevation = 0 }: { locale: Locale; date: Date; lat: number; lon: number; elevation?: number }) {
  const t = L[locale];
  const rtl = locale === 'ar';
  const dg = (v: string) => (rtl ? toArabicDigits(v) : v);

  const v = useMemo(() => {
    const res = calculateCrescentVisibility(lat, lon, date, locale, undefined, elevation);
    const best = res.moonsetDate && res.rawLagMinutes > 0
      ? new Date(res.sunsetDate.getTime() + (4 / 9) * (res.moonsetDate.getTime() - res.sunsetDate.getTime()))
      : res.sunsetDate;
    const obs = new Astronomy.Observer(lat, lon, elevation);
    const pos = (b: Astronomy.Body) => {
      const eq = Astronomy.Equator(b, best, obs, true, true);
      const h = Astronomy.Horizon(best, obs, eq.ra, eq.dec, 'normal');
      return { alt: h.altitude, az: h.azimuth };
    };
    return { sun: pos(Astronomy.Body.Sun), moon: pos(Astronomy.Body.Moon), view: getMoonView(best, lat, lon) };
  }, [date, lat, lon, elevation, locale]);

  const dAz = ((v.moon.az - v.sun.az + 540) % 360) - 180; // écart d'azimut, ±180
  const mx = Math.max(-150, Math.min(150, dAz * PX_PER_DEG));
  const my = Math.max(-40, Math.min(HORIZON - 40, v.moon.alt * PX_PER_DEG));
  const sy = Math.max(-60, Math.min(HORIZON - 20, v.sun.alt * PX_PER_DEG));
  const frame = String(v.view.frameNumber).padStart(4, '0');
  const f = (n: number) => dg(n.toFixed(1));

  return (
    <figure className="uaq-sky" aria-label={t.title}>
      <figcaption className="uaq-sky-title">{t.title}</figcaption>
      <div className="uaq-sky-pane" style={{ height: HORIZON + 40 }}>
        <div className="uaq-sky-sun" style={{ bottom: 40 + sy }} />
        <div className="uaq-sky-moon" style={{ bottom: 40 + my - 36, left: `calc(50% + ${mx}px - 36px)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/moon/moon.${frame}.jpg`} alt={t.moon} width={72} height={72} style={{ transform: `rotate(${v.view.rotationDeg}deg)` }} />
        </div>
        <div className="uaq-sky-ground"><span>{t.west}</span></div>
      </div>
      <div className="uaq-sky-legend">
        <span><b>{t.moon}</b> · {t.alt} <span className="ltr">{f(v.moon.alt)}°</span>{v.moon.alt < 0 ? ` (${t.below})` : ''} · {t.az} <span className="ltr">{f(v.moon.az)}°</span></span>
        <span><b>{t.sun}</b> · {t.alt} <span className="ltr">{f(v.sun.alt)}°</span> · {t.az} <span className="ltr">{f(v.sun.az)}°</span></span>
      </div>
      <p className="uaq-muted uaq-tiny">{t.cap}</p>
    </figure>
  );
}
