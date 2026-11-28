'use client';
import { useState } from 'react';

export interface Place { name: string; lat: number; lon: number; timeZone: string; country?: string; countryCode?: string; /** Altitude en mètres au-dessus du niveau de la mer, si connue */ elevation?: number }

/** Altitude réelle d'un point (Open-Meteo, modèle numérique de terrain) ; null si indisponible. */
export async function fetchElevation(lat: number, lon: number): Promise<number | null> {
  try {
    const j = await (await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}`)).json();
    const e = Array.isArray(j?.elevation) ? j.elevation[0] : null;
    return typeof e === 'number' && Number.isFinite(e) ? e : null;
  } catch { return null; }
}

interface Labels { city: string; placeholder: string; search: string; myLocation: string; locating: string; geoDenied: string; searching: string; noResult: string }

export default function PlacePicker({ lang, labels, onPick }: { lang: string; labels: Labels; onPick: (p: Place) => void }) {
  const [q, setQ] = useState('');
  const [list, setList] = useState<Place[]>([]);
  const [msg, setMsg] = useState('');

  async function search(e: React.FormEvent) {
    e.preventDefault();
    const name = q.trim();
    if (name.length < 2) return;
    setMsg(labels.searching);
    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=6&language=${lang}&format=json`;
      const j = await (await fetch(url)).json();
      const res: Place[] = (j.results ?? []).map((r: any) => ({
        name: [r.name, r.admin1, r.country].filter(Boolean).join(', '),
        lat: r.latitude, lon: r.longitude, timeZone: r.timezone ?? 'UTC', country: r.country, countryCode: r.country_code,
        elevation: typeof r.elevation === 'number' ? r.elevation : undefined,
      }));
      setList(res);
      setMsg(res.length ? '' : labels.noResult);
    } catch {
      setMsg(labels.noResult);
    }
  }

  function locate() {
    if (!navigator.geolocation) { setMsg(labels.geoDenied); return; }
    setMsg(labels.locating);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setMsg('');
        setList([]);
        const { latitude: lat, longitude: lon } = pos.coords;
        // Pays du lieu (pour régler automatiquement la méthode de calcul) : géocodage inverse sans clé.
        let countryCode: string | undefined;
        let country: string | undefined;
        try {
          const g = await (await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`)).json();
          countryCode = g.countryCode || undefined;
          country = g.countryName || undefined;
        } catch { /* sans pays : la méthode reste inchangée */ }
        const gpsAlt = pos.coords.altitude;
        setQ(''); setList([]); setMsg(''); // la saisie précédente (ex. une ville) ne correspond plus au lieu choisi
        onPick({ name: labels.myLocation, lat, lon, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, country, countryCode, elevation: typeof gpsAlt === 'number' && Number.isFinite(gpsAlt) ? gpsAlt : undefined });
      },
      () => setMsg(labels.geoDenied),
      { timeout: 10000 },
    );
  }

  return (
    <div>
      <form className="form" onSubmit={search} role="search">
        <label>
          {labels.city}
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={labels.placeholder} autoComplete="off" />
        </label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-accent" type="submit">{labels.search}</button>
          <button className="btn btn-ghost btn-ghost-cream-dark" type="button" onClick={locate}>{labels.myLocation}</button>
        </div>
      </form>
      <p className="small muted" role="status" aria-live="polite" style={{ margin: '8px 0 0' }}>{msg}</p>
      {list.length > 0 && (
        <ul className="results">
          {list.map((p) => (
            <li key={`${p.lat},${p.lon}`}>
              <button type="button" onClick={() => { onPick(p); setList([]); }}>{p.name}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
