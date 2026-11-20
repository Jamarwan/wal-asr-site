'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { getDashDict } from '@/i18n/dashboard';
import { getSunAltitude } from '@/lib/dynamicBannerWeb';
import { getMoonView } from '@/shared/moonDisplay';
import { getAstronomicalHijriDate } from '@/shared/hijriUmmAlQura';
import { getWeatherConditionDesc, getWindDirectionLabel } from '@/shared/i18n/translations';
import { METHOD_KEYS, formatClock, todayIso, type MethodKey } from '@/lib/prayer';
import { buildSchedule, formatCountdown } from '@/lib/schedule';
import { placeSunMoon } from '@/lib/astro';
import { fetchLiveWeather, type LiveWeather } from '@/lib/liveWeather';
import { usePersistentState } from '@/lib/storage';
import PlacePicker, { type Place } from '../PlacePicker';
import DashboardBanner from './DashboardBanner';
import './dashboard.css';

const DAKAR: Place = { name: 'Dakar', lat: 14.7167, lon: -17.4677, timeZone: 'Africa/Dakar' };
type Unit = 'C' | 'F';

const fmtTemp = (c: number, u: Unit) => `${Math.round(u === 'F' ? c * 9 / 5 + 32 : c)}°${u}`;

function moonPhase(fraction: number, waxing: boolean) {
  if (fraction < 0.02) return 'new' as const;
  if (fraction > 0.98) return 'full' as const;
  if (fraction >= 0.45 && fraction <= 0.55) return waxing ? ('firstQuarter' as const) : ('lastQuarter' as const);
  if (fraction < 0.5) return waxing ? ('waxingCrescent' as const) : ('waningCrescent' as const);
  return waxing ? ('waxingGibbous' as const) : ('waningGibbous' as const);
}
const PHASE_ICON = { new: '🌑', waxingCrescent: '🌒', firstQuarter: '🌓', waxingGibbous: '🌔', full: '🌕', waningGibbous: '🌖', lastQuarter: '🌗', waningCrescent: '🌘' };

export default function Dashboard({ locale, d }: { locale: Locale; d: Dict }) {
  const t = getDashDict(locale);
  const [place, setPlace] = usePersistentState<Place>('walasr.web.place', DAKAR);
  const [method, setMethod] = usePersistentState<MethodKey>('walasr.web.method', 'MuslimWorldLeague');
  const [madhab, setMadhab] = usePersistentState<'shafi' | 'hanafi'>('walasr.web.madhab', 'shafi');
  const [unit, setUnit] = usePersistentState<Unit>('walasr.web.unit', 'C');
  const [now, setNow] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  const [wState, setWState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [editing, setEditing] = useState(false);

  // 1 s pour le compte à rebours ; 30 s pour le ciel (le moteur de bannière est coûteux).
  useEffect(() => {
    setNow(Date.now());
    const s = setInterval(() => setNow(Date.now()), 1000);
    const m = setInterval(() => setTick((x) => x + 1), 30_000);
    return () => { clearInterval(s); clearInterval(m); };
  }, []);

  const loadWeather = useCallback(async () => {
    try {
      setWState('loading');
      setWeather(await fetchLiveWeather(place.lat, place.lon));
      setWState('ok');
    } catch {
      setWState('error');
    }
  }, [place.lat, place.lon]);

  useEffect(() => {
    loadWeather();
    const id = setInterval(loadWeather, 15 * 60_000);
    return () => clearInterval(id);
  }, [loadWeather]);

  const skyNow = useMemo(() => new Date(), [tick, place.lat, place.lon]); // eslint-disable-line react-hooks/exhaustive-deps
  const sky = useMemo(() => {
    try {
      return {
        ...placeSunMoon(skyNow, place.lat, place.lon, place.timeZone),
        alt: getSunAltitude(skyNow, place.lat, place.lon),
        moon: getMoonView(skyNow, place.lat, place.lon),
        hijri: getAstronomicalHijriDate(skyNow),
      };
    } catch {
      return null;
    }
  }, [skyNow, place]);

  const schedule = useMemo(() => {
    if (now === null) return null;
    try {
      return buildSchedule({ lat: place.lat, lon: place.lon, timeZone: place.timeZone, todayIso: todayIso(place.timeZone), method, madhab, now });
    } catch {
      return null;
    }
  }, [now === null ? 0 : Math.floor(now / 1000), place, method, madhab]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rendu serveur : simple cadre. Le contenu dépend de l'heure du visiteur et se calcule après montage.
  if (now === null) {
    return (
      <div className="dash">
        <div className="dash-skeleton" aria-hidden />
      </div>
    );
  }

  const loc = locale === 'ar' ? 'ar-u-nu-arab' : locale;
  const clock = (x: Date | null | undefined) => (x ? formatClock(x, place.timeZone, locale) : '—');
  const dateLine = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: place.timeZone }).format(skyNow);
  const hijriLine = sky ? (locale === 'ar' ? sky.hijri.formattedAr : locale === 'en' ? sky.hijri.formattedEn : sky.hijri.formattedFr) : '';
  const nextName = schedule?.next ? t.prayerNames[schedule.next.key] : '—';
  const remaining = schedule?.next ? formatCountdown(schedule.next.at.getTime() - now) : '--:--:--';
  const phase = sky ? moonPhase(sky.moon.fraction, sky.moon.isWaxing) : 'new';
  const cond = weather ? getWeatherConditionDesc(weather.conditionCode, locale, weather.isDay) : '';

  return (
    <div className="dash">
      <DashboardBanner now={skyNow} lat={place.lat} lon={place.lon} weather={weather}>
        {sky && (
          <span className="sky-telemetry-pill" suppressHydrationWarning>
            <span>{sky.alt > 8 ? '☀️' : sky.alt > 0 ? '🌅' : sky.alt > -6 ? '🌆' : sky.alt > -12 ? '🌌' : '🌙'}</span>
            <strong>{sky.alt >= 0 ? '+' : ''}{sky.alt.toFixed(1)}°</strong>
          </span>
        )}
        {weather && wState !== 'error' && (
          <span className="sky-telemetry-pill" suppressHydrationWarning>
            <strong className="ltr">{fmtTemp(weather.tempC, unit)}</strong>
            <span>{cond}</span>
          </span>
        )}
        {sky && (
          <span className="sky-telemetry-pill" suppressHydrationWarning>
            <span>{PHASE_ICON[phase]}</span>
            <span>{t.phases[phase]}</span>
            <strong>{Math.round(sky.moon.fraction * 100)}%</strong>
          </span>
        )}
        <span className="sky-telemetry-pill city-pill" suppressHydrationWarning>
          <span>📍</span>
          <span>{place.name}</span>
          <small>({formatClock(new Date(now), place.timeZone, locale)})</small>
        </span>
      </DashboardBanner>

      <div className="dash-bar">
        <span className="small muted">{t.placeLabel} : <strong>{place.name}</strong> · {dateLine} · {hijriLine}</span>
        <button className="btn btn-ghost dash-btn" type="button" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
          {editing ? t.close : `${t.change} · ${t.settings}`}
        </button>
      </div>

      {editing && (
        <section className="card" aria-label={t.settings}>
          <PlacePicker
            lang={locale}
            onPick={(p) => { setPlace(p); setWeather(null); }}
            labels={{ city: d.prayer.city, placeholder: d.prayer.cityPlaceholder, search: d.prayer.search, myLocation: d.prayer.myLocation, locating: d.prayer.locating, geoDenied: d.prayer.geoDenied, searching: d.prayer.searching, noResult: d.prayer.noResult }}
          />
          <div className="form" style={{ marginTop: 16 }}>
            <label>{t.method}
              <select value={method} onChange={(e) => setMethod(e.target.value as MethodKey)}>
                {METHOD_KEYS.map((k) => <option key={k} value={k}>{d.prayer.methods[k]}</option>)}
              </select>
            </label>
            <label>{t.madhab}
              <select value={madhab} onChange={(e) => setMadhab(e.target.value as 'shafi' | 'hanafi')}>
                <option value="shafi">{t.madhabShafi}</option>
                <option value="hanafi">{t.madhabHanafi}</option>
              </select>
            </label>
            <label>{t.unit}
              <select value={unit} onChange={(e) => setUnit(e.target.value as Unit)}>
                <option value="C">°C</option>
                <option value="F">°F</option>
              </select>
            </label>
          </div>
        </section>
      )}

      <section className="card gold dash-hero">
        <p className="small muted" style={{ margin: 0 }}>{t.nextPrayer}</p>
        <h2 className="dash-hero-name">{nextName}</h2>
        <p className="dash-hero-count"><span className="ltr">{num(remaining, locale)}</span></p>
        {schedule?.next && <p className="muted" style={{ margin: 0 }}>{t.in} <span className="ltr">{clock(schedule.next.at)}</span></p>}
        {schedule?.prev && (
          <>
            <div className="dash-progress" role="progressbar" aria-valuenow={Math.round(schedule.progress * 100)} aria-valuemin={0} aria-valuemax={100}>
              <span style={{ width: `${schedule.progress * 100}%` }} />
            </div>
            <p className="small muted" style={{ margin: 0 }}>
              {t.prayerNames[schedule.prev.key]} – <span className="ltr">{clock(schedule.prev.at)}</span> · <span className="ltr">{num(Math.round(schedule.progress * 100), locale)}%</span> {t.elapsed}
            </p>
          </>
        )}
      </section>

      <div className="grid c2">
        <section className="card">
          <h3>{t.prayersTitle}</h3>
          {schedule && (
            <table className="times">
              <tbody>
                {(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map((k) => (
                  <tr key={k} className={schedule.next && schedule.next.at.getTime() === schedule.today.times[k].getTime() ? 'next' : undefined}>
                    <td>{k === 'dhuhr' && schedule.today.isFriday ? t.jumuah : t.prayerNames[k]}</td>
                    <td><span className="ltr">{clock(schedule.today.times[k])}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="small muted" style={{ marginBottom: 0 }}>
            {t.qibla} : <span className="ltr">{schedule ? num(schedule.today.qiblaDeg.toFixed(1), locale) : '—'}</span>{t.qiblaUnit}
          </p>
        </section>

        <section className="card">
          <h3>{t.weatherTitle}</h3>
          {wState === 'loading' && !weather && <p className="muted">{t.weatherLoading}</p>}
          {wState === 'error' && <p className="muted">{t.weatherUnavailable}</p>}
          {weather && wState !== 'error' && (
            <>
              <p className="verdict" style={{ marginBottom: 4 }}>
                <span className="ltr">{num(fmtTemp(weather.tempC, unit), locale)}</span>{' '}
                <span className="muted" style={{ fontSize: '1rem', fontWeight: 400 }}>{cond}</span>
              </p>
              <dl className="kv">
                <dt>{t.feelsLike}</dt><dd><span className="ltr">{num(fmtTemp(weather.feelsLikeC, unit), locale)}</span></dd>
                <dt>{t.rain}</dt><dd><span className="ltr">{num(Math.round(weather.rainProbabilityPct), locale)}%</span></dd>
                <dt>{t.humidity}</dt><dd><span className="ltr">{num(Math.round(weather.humidity), locale)}%</span></dd>
                <dt>{t.wind}</dt><dd><span className="ltr">{num(Math.round(weather.windKph), locale)} {t.kmh}</span> {getWindDirectionLabel(weather.windDeg, 'short', locale)}</dd>
                <dt>{t.pressure}</dt><dd><span className="ltr">{num(Math.round(weather.seaLevelPressureHpa), locale)} hPa</span></dd>
                <dt>{t.visibility}</dt><dd><span className="ltr">{num((weather.visibilityM / 1000).toFixed(1), locale)} km</span></dd>
              </dl>
            </>
          )}
        </section>

        <section className="card">
          <h3>{t.skyTitle}</h3>
          {sky && (
            <div className="dash-sky">
              <div className="dash-moon" aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/moon/moon.${String(sky.moon.frameNumber).padStart(4, '0')}.jpg`} alt="" width={96} height={96} style={{ transform: `rotate(${sky.moon.rotationDeg}deg)` }} />
              </div>
              <dl className="kv">
                <dt>{t.moon}</dt><dd>{t.phases[phase]}</dd>
                <dt>{t.illuminated}</dt><dd><span className="ltr">{num(Math.round(sky.moon.fraction * 100), locale)}%</span> · {sky.moon.isWaxing ? t.waxing : t.waning}</dd>
                <dt>{t.sunrise}</dt><dd><span className="ltr">{clock(sky.sunrise)}</span></dd>
                <dt>{t.sunset}</dt><dd><span className="ltr">{clock(sky.sunset)}</span></dd>
                <dt>{t.moonrise}</dt><dd><span className="ltr">{clock(sky.moonrise)}</span></dd>
                <dt>{t.moonset}</dt><dd><span className="ltr">{clock(sky.moonset)}</span></dd>
              </dl>
            </div>
          )}
        </section>

        <section className="card">
          <h3>{t.dateTitle}</h3>
          <dl className="kv">
            <dt>{t.gregorian}</dt><dd>{dateLine}</dd>
            <dt>{t.hijri}</dt><dd>{hijriLine}</dd>
          </dl>
          <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>{t.soon}</p>
        </section>
      </div>
    </div>
  );
}
