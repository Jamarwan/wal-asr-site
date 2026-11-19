'use client';
import { useEffect, useState } from 'react';

// Mêmes jalons de couleur que la bannière de l'application (altitude du Soleil -> haut / milieu / bas).
const KF = [
  { alt: 50, top: '#0d47a1', mid: '#1976d2', bot: '#90caf9', star: 0 },
  { alt: 20, top: '#1565c0', mid: '#2196f3', bot: '#b3e5fc', star: 0 },
  { alt: 6, top: '#1a4f8c', mid: '#4a97d0', bot: '#fce4a0', star: 0 },
  { alt: 1, top: '#33639f', mid: '#8fb0d6', bot: '#f6d9a8', star: 0.04 },
  { alt: 0, top: '#2f5a96', mid: '#86a4cc', bot: '#f4c98f', star: 0.1 },
  { alt: -3, top: '#28497f', mid: '#7a8fbd', bot: '#eca98a', star: 0.2 },
  { alt: -6, top: '#1c3463', mid: '#4f5e92', bot: '#b97f8e', star: 0.35 },
  { alt: -12, top: '#070e24', mid: '#0c1736', bot: '#16244a', star: 0.8 },
  { alt: -18, top: '#0b131e', mid: '#0b131e', bot: '#0b131e', star: 1 },
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) =>
  '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');

function palette(alt: number) {
  if (alt >= KF[0].alt) return KF[0];
  if (alt <= KF[KF.length - 1].alt) return KF[KF.length - 1];
  for (let i = 0; i < KF.length - 1; i++) {
    const hi = KF[i], lo = KF[i + 1];
    if (alt <= hi.alt && alt >= lo.alt) {
      const t = (hi.alt - alt) / (hi.alt - lo.alt);
      return { alt, top: mix(hi.top, lo.top, t), mid: mix(hi.mid, lo.mid, t), bot: mix(hi.bot, lo.bot, t), star: hi.star + (lo.star - hi.star) * t };
    }
  }
  return KF[0];
}

/** Hauteur approximative du Soleil selon l'heure locale du visiteur (décor, pas un calcul astronomique). */
function approxAltitude(hour: number) {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 6 && h <= 18) return 64 * Math.sin((Math.PI * (h - 6)) / 12);
  const n = h > 18 ? h - 18 : h + 6;
  return -26 * Math.sin((Math.PI * n) / 12);
}

export default function SkyHero({ children }: { children: React.ReactNode }) {
  const [alt, setAlt] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setAlt(approxAltitude(d.getHours() + d.getMinutes() / 60));
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);

  const p = alt === null ? null : palette(alt);
  const style = p ? { background: `linear-gradient(${p.top}, ${p.mid} 60%, ${p.bot})` } : undefined;
  const night = alt !== null && alt < -6;
  const sunUp = alt !== null && alt > -4;
  const orbBottom = alt === null ? 40 : Math.max(8, Math.min(70, 18 + Math.max(alt, -4) * 0.9));

  return (
    <section className="hero" style={style}>
      {p && <div className="stars" style={{ opacity: p.star }} aria-hidden />}
      {alt !== null && (
        <div
          className="orb"
          aria-hidden
          style={{
            insetInlineEnd: '10%',
            bottom: `${orbBottom}%`,
            background: night
              ? 'radial-gradient(circle at 35% 35%, #fffdf2, #d9dde8 70%)'
              : 'radial-gradient(circle, #fffdf2 0%, #ffd27a 45%, rgba(255,154,60,0) 72%)',
            boxShadow: night ? '0 0 40px rgba(220,230,255,.45)' : '0 0 90px 30px rgba(255,200,110,.55)',
            opacity: sunUp || night ? 1 : 0.3,
          }}
        />
      )}
      <div className="wrap">{children}</div>
    </section>
  );
}
