'use client';

/**
 * LottieIcon — équivalent web de AstroLottie (React Native) de l'app Wal-Asr.
 * Charge les fichiers JSON depuis /public/lottie/ via fetch, puis les anime avec lottie-web.
 */

import React, { useEffect, useRef } from 'react';

export type AstroLottieName =
  | 'sunrise'
  | 'sunset'
  | 'moonrise'
  | 'moonset'
  | 'clear-day'
  | 'clear-night'
  | 'compass'
  | 'barometer';

interface LottieIconProps {
  name: AstroLottieName;
  isDark?: boolean;
  size?: number;
  /** true = boucle infinie (défaut). false = joue une fois. */
  loop?: boolean;
  className?: string;
}

export function LottieIcon({ name, isDark = false, size = 48, loop = true, className = '' }: LottieIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<unknown>(null);

  // Résout le nom du fichier : variante dark quand disponible
  const DARK_VARIANTS: Partial<Record<AstroLottieName, string>> = {
    sunrise: 'sunrise-dark',
    sunset: 'sunset-dark',
    moonrise: 'moonrise-dark',
    moonset: 'moonset-dark',
  };
  const filename = isDark && DARK_VARIANTS[name] ? DARK_VARIANTS[name] : name;

  useEffect(() => {
    if (!containerRef.current) return;
    let anim: { destroy: () => void } | null = null;
    let cancelled = false;

    const run = async () => {
      try {
        const lottie = (await import('lottie-web')).default;
        const res = await fetch(`/lottie/${filename}.json`);
        if (!res.ok || cancelled) return;
        const animationData = await res.json();
        if (cancelled || !containerRef.current) return;

        // Nettoie une animation précédente
        containerRef.current.innerHTML = '';

        anim = lottie.loadAnimation({
          container: containerRef.current,
          renderer: 'svg',
          loop,
          autoplay: true,
          animationData,
        });
        if (!cancelled) animRef.current = anim;
      } catch {
        // Silencieux en cas d'erreur réseau ou JSON invalide
      }
    };

    run();

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filename, loop]);

  return (
    <div
      ref={containerRef}
      className={`lottie-icon ${className}`}
      style={{ width: size, height: size, display: 'inline-block', flexShrink: 0 }}
      aria-hidden="true"
    />
  );
}
