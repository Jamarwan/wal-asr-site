'use client';
import { useEffect, useState } from 'react';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';
import { fetchCurrentWeather, type CurrentWeather } from '@/shared/weatherService';

/** Météo réelle de La Mecque (Open-Meteo), rafraîchie toutes les 10 minutes. Null si indisponible. */
export default function useKaabaWeather(): CurrentWeather | null {
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const w = await fetchCurrentWeather(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, 'Makkah', { isolatedCache: true });
        if (alive) setWeather(w && !w.isSimulated ? w : null);
      } catch { /* hors ligne : repli astronomique */ }
    };
    load();
    const id = setInterval(load, 10 * 60 * 1000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return weather;
}
