'use client';
import { useId } from 'react';

/**
 * Photo NASA SVS de la Lune, rendue comme dans l'application (MoonNasaImage) :
 * disque rogné sur fond noir, image « contain », rotation issue de getMoonView(), et halo blanc très discret
 * qui révèle la silhouette de la Lune à la nouvelle lune et aux fins croissants.
 */
export default function MoonPhoto({ frame, rotationDeg, size, alt, halo = true, className }: {
  frame: number; rotationDeg: number; size: number; alt: string; halo?: boolean; className?: string;
}) {
  const gid = `mh${useId().replace(/:/g, '')}`;
  const pad = halo ? Math.round(size * 0.15) : 0;
  const outer = size + pad * 2;
  const f = String(frame).padStart(4, '0');
  return (
    <span className={className} style={{ position: 'relative', display: 'inline-flex', width: outer, height: outer, alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
      {halo && (
        <svg width={outer} height={outer} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <radialGradient id={gid} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff" stopOpacity=".09" />
              <stop offset={`${Math.round((size / outer) * 85)}%`} stopColor="#fff" stopOpacity=".06" />
              <stop offset={`${Math.round((size / outer) * 100)}%`} stopColor="#fff" stopOpacity=".03" />
              <stop offset="100%" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={outer / 2} cy={outer / 2} r={outer / 2} fill={`url(#${gid})`} />
        </svg>
      )}
      <span style={{ position: 'relative', width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: '#000', display: 'block' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/moon/moon.${f}.jpg`} alt={alt} width={size} height={size} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', transform: `rotate(${Math.round(rotationDeg)}deg)` }} />
      </span>
    </span>
  );
}
