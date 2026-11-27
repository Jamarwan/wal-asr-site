'use client';
// Position instantanée du Soleil (coin supérieur gauche) et de la Lune (coin supérieur droit) d'une bannière :
// altitude, azimut, vitesse de montée ou de descente (secondes d'arc par seconde) et distance.
// Mêmes calculs que la carte « Ciel » de l'application (astronomy-engine, réfraction progressive près de l'horizon).
import { useMemo } from 'react';
import * as Astronomy from 'astronomy-engine';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import './sky-readout.css';

const AU_KM = 149597870.7;

function horizon(date: Date, obs: Astronomy.Observer, ra: number, dec: number) {
  const geom = Astronomy.Horizon(date, obs, ra, dec, undefined);
  if (geom.altitude <= -2) return { alt: geom.altitude, az: geom.azimuth };
  const app = Astronomy.Horizon(date, obs, ra, dec, 'normal');
  const w = Math.min(1, Math.max(0, (geom.altitude + 2) / 1.5));
  return { alt: geom.altitude + (app.altitude - geom.altitude) * w, az: app.azimuth };
}

function dms(deg: number, signed: boolean) {
  const total = Math.round(Math.abs(deg) * 3600);
  const d = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const sign = total === 0 ? (signed ? '+' : '') : deg < 0 ? '-' : signed ? '+' : '';
  return `${sign}${d}°${String(m).padStart(2, '0')}'${String(s).padStart(2, '0')}"`;
}

function read(body: Astronomy.Body, date: Date, obs: Astronomy.Observer) {
  const eq0 = Astronomy.Equator(body, date, obs, true, true);
  const h0 = horizon(date, obs, eq0.ra, eq0.dec);
  const d1 = new Date(date.getTime() + 1000);
  const eq1 = Astronomy.Equator(body, d1, obs, true, true);
  const h1 = horizon(d1, obs, eq1.ra, eq1.dec);
  // Point sub-solaire / sub-lunaire (zénith) : déclinaison et longitude = AR − temps sidéral de Greenwich.
  const gmstH = Astronomy.SiderealTime(date);
  const zLon = ((eq0.ra * 15 - gmstH * 15 + 540) % 360) - 180;
  const lit = body === Astronomy.Body.Moon ? Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction * 100 : null;
  return { alt: h0.alt, az: h0.az, rate: (h1.alt - h0.alt) * 3600, dist: eq0.dist, zLat: eq0.dec, zLon, lit };
}

function dm(deg: number, isLat: boolean, rtl: boolean) {
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  let m = Math.round((abs - d) * 60);
  let dd = d;
  if (m === 60) { m = 0; dd += 1; }
  const card = isLat ? (deg >= 0 ? (rtl ? 'ش' : 'N') : (rtl ? 'ج' : 'S')) : (deg >= 0 ? (rtl ? 'ق' : 'E') : (rtl ? 'غ' : 'W'));
  return `${dd}°${String(m).padStart(2, '0')}' ${card}`;
}

const TXT = {
  fr: { sun: 'Soleil', moon: 'Lune', alt: 'Alt', az: 'Az', km: 'km', ua: 'UA', zen: 'Zénith', lit: 'éclairé' },
  en: { sun: 'Sun', moon: 'Moon', alt: 'Alt', az: 'Az', km: 'km', ua: 'AU', zen: 'Zenith', lit: 'lit' },
  ar: { sun: 'الشمس', moon: 'القمر', alt: 'ارتفاع', az: 'سمت', km: 'كم', ua: 'و.ف', zen: 'السمت', lit: 'مضاء' },
} as const;

export default function SkyBodyReadout({ date, lat, lon, locale, zenith = false }: { date: Date; lat: number; lon: number; locale: Locale; zenith?: boolean }) {
  const t = TXT[locale];
  const sec = Math.floor(date.getTime() / 1000);
  const data = useMemo(() => {
    try {
      const obs = new Astronomy.Observer(lat, lon, 0);
      const d = new Date(sec * 1000);
      return { sun: read(Astronomy.Body.Sun, d, obs), moon: read(Astronomy.Body.Moon, d, obs) };
    } catch {
      return null;
    }
  }, [sec, lat, lon]);
  if (!data) return null;

  const card = (key: 'sun' | 'moon', side: 'left' | 'right') => {
    const b = data[key];
    const up = b.rate >= 0;
    const dist = key === 'moon'
      ? `${num(Math.round(b.dist * AU_KM).toLocaleString('fr-FR'), locale)} ${t.km}`
      : `${num(b.dist.toFixed(2), locale)} ${t.ua}`;
    return (
      <div className={`sky-readout sky-readout-${side} sky-readout-${key}`} dir="ltr" lang={locale}>
        <div className="sr-name"><i aria-hidden />{t[key]}</div>
        <div className="sr-line"><span>{t.alt}</span><b>{num(dms(b.alt, true), locale)}</b></div>
        <div className="sr-line"><span>{t.az}</span><b>{num(dms(b.az, false), locale)}</b></div>
        {zenith && (
          <div className="sr-zen">
            <span>{t.zen}</span>
            <b>{num(dm(b.zLat, true, locale === 'ar'), locale)} · {num(dm(b.zLon, false, locale === 'ar'), locale)}</b>
          </div>
        )}
        {zenith && b.lit !== null && <div className="sr-lit">{num(Math.round(b.lit), locale)}% {t.lit}</div>}
        <div className="sr-extra"><span className={up ? 'up' : 'down'}>{up ? '↗ +' : '↘ '}{num(b.rate.toFixed(1), locale)}&quot;/s</span><span>{dist}</span></div>
      </div>
    );
  };

  return (
    <>
      {card('sun', 'left')}
      {card('moon', 'right')}
    </>
  );
}
