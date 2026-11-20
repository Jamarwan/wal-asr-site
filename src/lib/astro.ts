import * as Astronomy from 'astronomy-engine';
import { getLocationDateParts, wallTimeToInstant } from '@shared/timeZoneUtils';

export interface PlaceSunMoon {
  sunrise: Date | null;
  sunset: Date | null;
  moonrise: Date | null;
  moonset: Date | null;
}

/** Lever / coucher du Soleil et de la Lune pour le jour civil DU LIEU (et non celui du navigateur). */
export function placeSunMoon(now: Date, lat: number, lon: number, timeZone: string): PlaceSunMoon {
  const p = getLocationDateParts(now, timeZone);
  const start = wallTimeToInstant(p.year, p.month, p.day, 0, 0, timeZone);
  const obs = new Astronomy.Observer(lat, lon, 0);
  const find = (body: Astronomy.Body, dir: 1 | -1) => {
    try {
      const r = Astronomy.SearchRiseSet(body, obs, dir, start, 1);
      return r ? r.date : null;
    } catch {
      return null;
    }
  };
  return {
    sunrise: find(Astronomy.Body.Sun, +1),
    sunset: find(Astronomy.Body.Sun, -1),
    moonrise: find(Astronomy.Body.Moon, +1),
    moonset: find(Astronomy.Body.Moon, -1),
  };
}
