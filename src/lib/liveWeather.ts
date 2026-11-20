/** Météo du tableau de bord : Open-Meteo (même source que l'application). */
export interface LiveWeather {
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKph: number;
  windDeg: number;
  surfacePressureHpa: number;
  seaLevelPressureHpa: number;
  cloudCoverPct: number;
  cloudCoverLowPct: number;
  cloudCoverMidPct: number;
  cloudCoverHighPct: number;
  visibilityM: number;
  precipitationRateMmH: number;
  rainProbabilityPct: number;
  /** Code de type OpenWeatherMap (même convention que l'application et le moteur de bannière) */
  conditionCode: number;
  isDay: boolean;
  aerosolOpticalDepth?: number;
  dustUgM3?: number;
  fetchedAt: number;
}

export function wmoToOwm(w: number): number {
  if (w === 0) return 800;
  if (w === 1) return 801;
  if (w === 2) return 802;
  if (w === 3) return 804;
  if (w === 45 || w === 48) return 741;
  if (w >= 51 && w <= 55) return 300;
  if (w === 56 || w === 57) return 511;
  if (w === 61) return 500;
  if (w === 63) return 501;
  if (w === 65) return 502;
  if (w === 66 || w === 67) return 511;
  if (w === 71) return 600;
  if (w === 73) return 601;
  if (w === 75) return 602;
  if (w === 77) return 611;
  if (w === 80) return 520;
  if (w === 81) return 521;
  if (w === 82) return 522;
  if (w === 85) return 620;
  if (w === 86) return 621;
  if (w === 95) return 211;
  if (w === 96 || w === 99) return 202;
  return 800;
}

const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? v : d);

export async function fetchLiveWeather(lat: number, lon: number): Promise<LiveWeather> {
  const current = [
    'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day', 'weather_code', 'wind_speed_10m',
    'wind_direction_10m', 'precipitation', 'surface_pressure', 'pressure_msl', 'cloud_cover', 'cloud_cover_low',
    'cloud_cover_mid', 'cloud_cover_high', 'visibility',
  ].join(',');
  const forecast = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=${current}&hourly=precipitation_probability&forecast_days=2&timezone=auto&timeformat=unixtime`;
  const air = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=aerosol_optical_depth,dust`;

  const [fr, ar] = await Promise.allSettled([
    fetch(forecast).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }),
    fetch(air).then((r) => (r.ok ? r.json() : null)),
  ]);
  if (fr.status !== 'fulfilled' || !fr.value?.current) throw new Error('weather unavailable');
  const c = fr.value.current;

  // Probabilité de pluie de l'heure en cours (dernier créneau horaire <= maintenant)
  let rainProb = 0;
  const times: number[] = fr.value.hourly?.time ?? [];
  const probs: number[] = fr.value.hourly?.precipitation_probability ?? [];
  const nowS = Date.now() / 1000;
  let idx = -1;
  for (let i = 0; i < times.length; i++) if (times[i] <= nowS) idx = i;
  if (idx >= 0) rainProb = num(probs[idx]);

  const aq = ar.status === 'fulfilled' ? ar.value?.current : null;
  return {
    tempC: num(c.temperature_2m),
    feelsLikeC: num(c.apparent_temperature, num(c.temperature_2m)),
    humidity: num(c.relative_humidity_2m),
    windKph: num(c.wind_speed_10m),
    windDeg: num(c.wind_direction_10m),
    surfacePressureHpa: num(c.surface_pressure, 1013),
    seaLevelPressureHpa: num(c.pressure_msl, num(c.surface_pressure, 1013)),
    cloudCoverPct: num(c.cloud_cover),
    cloudCoverLowPct: num(c.cloud_cover_low),
    cloudCoverMidPct: num(c.cloud_cover_mid),
    cloudCoverHighPct: num(c.cloud_cover_high),
    visibilityM: num(c.visibility, 10000),
    precipitationRateMmH: num(c.precipitation),
    rainProbabilityPct: rainProb,
    conditionCode: wmoToOwm(num(c.weather_code)),
    isDay: c.is_day === 1,
    aerosolOpticalDepth: aq && typeof aq.aerosol_optical_depth === 'number' ? aq.aerosol_optical_depth : undefined,
    dustUgM3: aq && typeof aq.dust === 'number' ? aq.dust : undefined,
    fetchedAt: Date.now(),
  };
}
