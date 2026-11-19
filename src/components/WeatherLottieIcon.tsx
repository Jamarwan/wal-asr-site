'use client';
/**
 * WeatherLottieIcon — Web version (lottie-web)
 * Mappe le code de condition OWM + isDay vers le fichier Lottie fill correspondant.
 * Identique à WeatherLottieIcon.tsx de l'app Wal-Asr (mêmes clés, même logique).
 */
import React, { useEffect, useRef } from 'react';
import lottie, { AnimationItem } from 'lottie-web';

// ── Mapping conditionCode OWM + isDay → nom de fichier ────────────────────────

type AnimKey =
  | 'clear-day' | 'clear-night'
  | 'mostly-clear-day' | 'mostly-clear-night'
  | 'partly-cloudy-day' | 'partly-cloudy-night'
  | 'partly-cloudy-day-rain' | 'partly-cloudy-night-rain'
  | 'partly-cloudy-day-drizzle' | 'partly-cloudy-night-drizzle'
  | 'overcast' | 'overcast-day' | 'overcast-night'
  | 'overcast-day-rain' | 'overcast-night-rain'
  | 'drizzle' | 'rain' | 'sleet' | 'snow'
  | 'fog' | 'fog-day' | 'fog-night'
  | 'haze-day' | 'haze-night'
  | 'dust-day' | 'dust-night'
  | 'smoke'
  | 'thunderstorms-day' | 'thunderstorms-night'
  | 'thunderstorms-day-rain' | 'thunderstorms-night-rain'
  | 'thunderstorms-extreme' | 'thunderstorms-extreme-day' | 'thunderstorms-extreme-night'
  | 'not-available';

/** Coefficients de compensation optique (identiques à l'app) */
const OPTICAL_SCALE: Partial<Record<AnimKey, number>> = {
  'clear-day': 0.76,
  'mostly-clear-day': 1.03,
  'mostly-clear-night': 1.36,
  'partly-cloudy-day': 0.98,
  'partly-cloudy-night': 1.07,
  'partly-cloudy-day-rain': 0.87,
  'partly-cloudy-night-rain': 0.94,
  'partly-cloudy-day-drizzle': 0.88,
  'partly-cloudy-night-drizzle': 0.96,
  'overcast': 1.07,
  'overcast-day': 0.96,
  'overcast-night': 1.05,
  'overcast-day-rain': 0.84,
  'overcast-night-rain': 0.91,
  'rain': 0.96,
  'drizzle': 0.98,
  'sleet': 0.98,
  'snow': 0.98,
  'smoke': 0.92,
  'clear-night': 1.41,
  'fog': 0.97,
  'fog-day': 1.10,
  'fog-night': 1.46,
  'haze-day': 1.10,
  'haze-night': 1.46,
  'dust-day': 0.76,
  'dust-night': 0.97,
  'thunderstorms-day': 0.88,
  'thunderstorms-night': 0.95,
  'thunderstorms-day-rain': 0.87,
  'thunderstorms-night-rain': 0.94,
};

function resolveAnimKey(conditionCode: number, isDay: boolean): AnimKey {
  // 200–232 : Orages
  if (conditionCode >= 200 && conditionCode <= 232) {
    if (conditionCode === 212) return isDay ? 'thunderstorms-extreme-day' : 'thunderstorms-extreme-night';
    if (conditionCode === 210) return isDay ? 'thunderstorms-day' : 'thunderstorms-night';
    return isDay ? 'thunderstorms-day-rain' : 'thunderstorms-night-rain';
  }
  // 300–321 : Bruine
  if (conditionCode >= 300 && conditionCode <= 321) return 'drizzle';
  // 500–531 : Pluie
  if (conditionCode >= 502 && conditionCode <= 504) return isDay ? 'overcast-day-rain' : 'overcast-night-rain';
  if (conditionCode === 520 || conditionCode === 521) return isDay ? 'partly-cloudy-day-rain' : 'partly-cloudy-night-rain';
  if (conditionCode >= 500 && conditionCode <= 531) return 'rain';
  // 600–622 : Neige & Grésil
  if (conditionCode === 611 || conditionCode === 612 || conditionCode === 613) return 'sleet';
  if (conditionCode >= 600 && conditionCode <= 622) return 'snow';
  // 7xx : Atmosphère
  if (conditionCode === 711) return 'smoke';
  if (conditionCode === 721) return isDay ? 'haze-day' : 'haze-night';
  if (conditionCode === 741 || conditionCode === 701) return isDay ? 'fog-day' : 'fog-night';
  if (conditionCode === 751 || conditionCode === 761 || conditionCode === 762) return isDay ? 'dust-day' : 'dust-night';
  if (conditionCode >= 700 && conditionCode <= 799) return isDay ? 'fog-day' : 'fog-night';
  // 800–804 : Nuages
  if (conditionCode === 800) return isDay ? 'clear-day' : 'clear-night';
  if (conditionCode === 801) return isDay ? 'mostly-clear-day' : 'mostly-clear-night';
  if (conditionCode === 802) return isDay ? 'partly-cloudy-day' : 'partly-cloudy-night';
  if (conditionCode === 803) return 'overcast';
  if (conditionCode === 804) return isDay ? 'overcast-day' : 'overcast-night';
  return isDay ? 'clear-day' : 'clear-night';
}

export interface WeatherLottieIconProps {
  conditionCode: number;
  isDay: boolean;
  size?: number;
  loop?: boolean;
  className?: string;
}

export function WeatherLottieIcon({
  conditionCode,
  isDay,
  size = 64,
  loop = true,
  className,
}: WeatherLottieIconProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<AnimationItem | null>(null);
  const key = resolveAnimKey(conditionCode, isDay);
  const scale = OPTICAL_SCALE[key] ?? 1.0;

  useEffect(() => {
    if (!containerRef.current) return;
    // Détruire l'animation précédente
    if (animRef.current) {
      animRef.current.destroy();
      animRef.current = null;
    }
    animRef.current = lottie.loadAnimation({
      container: containerRef.current,
      renderer: 'svg',
      loop,
      autoplay: true,
      path: `/lottie/${key}.json`,
    });
    return () => {
      animRef.current?.destroy();
      animRef.current = null;
    };
  }, [key, loop]);

  return (
    <div
      className={className}
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        ref={containerRef}
        style={{
          width: size,
          height: size,
          transform: scale !== 1.0 ? `scale(${scale})` : undefined,
        }}
      />
    </div>
  );
}
