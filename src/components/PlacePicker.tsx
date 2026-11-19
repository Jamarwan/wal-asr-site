'use client';
import { useState } from 'react';

export interface Place { name: string; lat: number; lon: number; timeZone: string }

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
        lat: r.latitude, lon: r.longitude, timeZone: r.timezone ?? 'UTC',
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
      (pos) => {
        setMsg('');
        setList([]);
        onPick({ name: labels.myLocation, lat: pos.coords.latitude, lon: pos.coords.longitude, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone });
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
          <button className="btn btn-ghost" type="button" onClick={locate} style={{ color: 'var(--accent)' }}>{labels.myLocation}</button>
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
