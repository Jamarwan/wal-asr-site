'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { getDashDict } from '@/i18n/dashboard';
import { getSunAltitude } from '@/shared/DynamicBanner';
import { getMoonView } from '@/shared/moonDisplay';
import { getAstronomicalHijriDate } from '@/shared/hijriUmmAlQura';
import { getAutomatedPrayerProfile } from '@/shared/prayerProfile';
import { getWeatherConditionDesc, getWindDirectionLabel } from '@/shared/i18n/translations';
import { METHOD_KEYS, formatClock, todayIso, type MethodKey } from '@/lib/prayer';
import { buildSchedule, formatCountdown } from '@/lib/schedule';
import { placeSunMoon } from '@/lib/astro';
import { fetchLiveWeather, type LiveWeather } from '@/lib/liveWeather';
import { fetchCurrentWeather, type CurrentWeather } from '@/shared/weatherService';
import { usePersistentState } from '@/lib/storage';
import { HOME_BANNERS, type HomeBannerKey } from '@/shared/banners/bannersCatalog';
import PlacePicker, { type Place } from '../PlacePicker';
import DashboardBanner from './DashboardBanner';
import CalendarSection from './CalendarSection';
import PrayerSection from './PrayerSection';
import { ZAKAT_PAGE } from '@/i18n/zakat';
import SkyTimesPanel from '@/components/SkyTimesPanel';
import WeatherCardBlock from '@/components/WeatherCardBlock';
import { LottieIcon, type AstroLottieName } from '@/components/LottieIcon';
import './dashboard.css';

const DAKAR: Place = { name: 'Dakar', lat: 14.7167, lon: -17.4677, timeZone: 'Africa/Dakar' };
type Unit = 'C' | 'F';

const fmtTemp = (c: number, u: Unit) => `${Math.round(u === 'F' ? c * 9 / 5 + 32 : c)}°${u}`;

const PRAYER_LOTTIES: Record<'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', AstroLottieName> = {
  fajr: 'sunrise',
  sunrise: 'clear-day',
  dhuhr: 'clear-day',
  asr: 'clear-day',
  maghrib: 'sunset',
  isha: 'clear-night',
};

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
  const [bannerId, setBannerId] = usePersistentState<HomeBannerKey>('walasr.web.bannerId', 'bg-1');
  const [now, setNow] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const [weather, setWeather] = useState<LiveWeather | null>(null);
  // Météo du moteur de bannière : même fonction de récupération que l'application (mêmes données, mêmes règles).
  const [bannerWeather, setBannerWeather] = useState<CurrentWeather | null>(null);
  const [wState, setWState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [editing, setEditing] = useState(false);
  const [autoNote, setAutoNote] = useState('');

  // 1 s pour le compte à rebours ; 30 s pour le ciel (le moteur de bannière est coûteux).
  useEffect(() => {
    setNow(Date.now());
    const s = setInterval(() => setNow(Date.now()), 1000);
    const m = setInterval(() => setTick((x) => x + 1), 30_000);
    return () => { clearInterval(s); clearInterval(m); };
  }, []);

  // Choisir un lieu règle automatiquement la méthode de calcul et l'Asr, comme dans l'application (modifiables ensuite).
  const applyProfile = (p: Place) => {
    if (!p.country && !p.countryCode) { setAutoNote(''); return; }
    const prof = getAutomatedPrayerProfile(p.country, p.countryCode, p.lat, p.lon);
    if ((METHOD_KEYS as readonly string[]).includes(prof.method)) setMethod(prof.method as MethodKey);
    setMadhab(prof.madhab);
    setAutoNote(locale === 'ar' ? prof.reasonAr : locale === 'en' ? prof.reasonEn : prof.reasonFr);
  };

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

  useEffect(() => {
    let dead = false;
    const load = () => {
      fetchCurrentWeather(place.lat, place.lon, place.name)
        .then((w) => { if (!dead) setBannerWeather(w.isSimulated ? null : w); })
        .catch(() => { if (!dead) setBannerWeather(null); });
    };
    setBannerWeather(null);
    load();
    const id = setInterval(load, 15 * 60_000);
    return () => { dead = true; clearInterval(id); };
  }, [place.lat, place.lon, place.name]);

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
  const isDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;

  return (
    <div className="dash">
      <DashboardBanner now={skyNow} liveNow={new Date(now)} locale={locale} lat={place.lat} lon={place.lon} weather={bannerWeather} bannerId={bannerId}>
        <div className="banner-overlay-hero">
          <div className="banner-overlay-header">
            <span className="banner-overlay-label">{t.nextPrayer}</span>
            {schedule?.next && (
              <span className="banner-overlay-time">
                {t.in} <span className="ltr">{clock(schedule.next.at)}</span>
              </span>
            )}
          </div>
          <h2 className="banner-overlay-name">{nextName}</h2>
          <p className="banner-overlay-count">
            <span className="ltr">{num(remaining, locale)}</span>
          </p>
          {schedule?.prev && (
            <div className="banner-overlay-footer">
              <div
                className="banner-overlay-progress"
                role="progressbar"
                aria-valuenow={Math.round(schedule.progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <span style={{ width: `${schedule.progress * 100}%` }} />
              </div>
              <p className="banner-overlay-sub">
                {t.prayerNames[schedule.prev.key]} – <span className="ltr">{clock(schedule.prev.at)}</span> · <span className="ltr">{num(Math.round(schedule.progress * 100), locale)}%</span> {t.elapsed}
              </p>
            </div>
          )}
        </div>
      </DashboardBanner>

      <div className="dash-bar">
        <span style={{ fontSize: '0.98rem', color: 'var(--fg)' }}>
          {t.placeLabel} : <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>{place.name}</strong> · {dateLine} · <span style={{ color: '#f3e1b6', fontWeight: 600 }}>{hijriLine}</span>
        </span>
        <button className="btn btn-ghost dash-btn" type="button" onClick={() => setEditing((v) => !v)} aria-expanded={editing}>
          {editing ? t.close : `${t.change} · ${t.settings}`}
        </button>
      </div>

      {editing && (
        <section className="card" aria-label={t.settings}>
          <PlacePicker
            lang={locale}
            onPick={(p) => { setPlace(p); setWeather(null); applyProfile(p); }}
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
          {autoNote && <p className="small muted" style={{ margin: '10px 0 0' }}>{t.autoNote} {autoNote}</p>}
          <div style={{ marginTop: 16 }}>
            <span className="small muted" style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>{t.landscape} :</span>
            <div className="theme-pills-grid">
              {HOME_BANNERS.map((b) => {
                const title = locale === 'ar' ? b.titleAr : locale === 'en' ? b.titleEn : b.titleFr;
                return (
                  <button
                    key={b.id}
                    type="button"
                    className={`theme-pill ${bannerId === b.id ? 'active' : ''}`}
                    onClick={() => setBannerId(b.id)}
                  >
                    {title}
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="card gold dash-ephem-card">
        <PrayerSection locale={locale} title={t.prayersTitle} lat={place.lat} lon={place.lon} timeZone={place.timeZone} method={method} madhab={madhab} now={skyNow}>
          <div className="dash-prayers-grid">
            {(['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const).map((k) => {
              const isNext = schedule?.next && schedule.next.at.getTime() === schedule.today.times[k].getTime();
              const prayerName = k === 'dhuhr' && schedule?.today.isFriday ? t.jumuah : t.prayerNames[k];
              return (
                <div key={k} className={`sky-times-card sky-times-card--highlight${isNext ? ' is-next-prayer' : ''}`}>
                  <LottieIcon name={PRAYER_LOTTIES[k]} isDark={isDark} size={38} loop />
                  <div className="sky-times-card-info">
                    <span className="sky-times-card-label" title={isNext ? `${prayerName} (${t.nextPrayer})` : prayerName}>
                      {prayerName}
                    </span>
                    <span className="sky-times-card-value" suppressHydrationWarning>
                      <span className="ltr">{schedule ? clock(schedule.today.times[k]) : '—'}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="sky-times-daylength" style={{ marginTop: 14 }}>
            <span className="sky-times-daylength-label">{t.qibla}</span>
            <span className="sky-times-daylength-value" suppressHydrationWarning>
              <span className="ltr">{schedule ? num(schedule.today.qiblaDeg.toFixed(1), locale) : '—'}</span>{t.qiblaUnit}
            </span>
          </div>
        </PrayerSection>
      </section>

      <section className="card gold dash-ephem-card">
        <CalendarSection locale={locale} now={skyNow} timeZone={place.timeZone} />
      </section>

      <section className="card gold dash-ephem-card">
        <SkyTimesPanel
          locale={locale}
          lat={place.lat}
          lon={place.lon}
          cityName={place.name}
          hideHeader={false}
          hideCitySelector={true}
          hideDate={true}
          timeZone={place.timeZone}
        />
      </section>

      <section className="card gold dash-ephem-card">
        <WeatherCardBlock
          lat={place.lat}
          lon={place.lon}
          locale={locale}
          cityName={place.name}
          timeZone={place.timeZone}
        />
      </section>

      <section className="card gold dash-ephem-card" style={{ marginTop: 24 }}>
        <div className="sky-times-section-header" style={{ marginBottom: 16 }}>
          <h2 className="sky-times-title">{d.tools.title}</h2>
          <span className="sky-times-section-line" aria-hidden />
        </div>
        <p className="muted" style={{ marginTop: 0, marginBottom: 20 }}>{d.tools.lead}</p>
        <div className="grid c3">
          {[
            { href: 'prayer-times', ...d.tools.prayer },
            { href: 'crescent', ...d.tools.crescent },
            { href: 'zakat', ...ZAKAT_PAGE[locale].card },
          ].map((c) => (
            <Link
              key={c.href}
              href={`/${locale}/tools/${c.href}`}
              className="card gold"
              style={{
                textDecoration: 'none',
                color: 'inherit',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
            >
              <h3 style={{ marginTop: 0 }}>{c.t}</h3>
              <p className="muted" style={{ flex: 1, marginBottom: 20 }}>{c.d}</p>
              <span className="btn btn-accent" style={{ alignSelf: 'flex-start', marginTop: 'auto' }}>
                {d.tools.open}
              </span>
            </Link>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 20, marginBottom: 0 }}>{d.tools.disclaimer}</p>
      </section>
    </div>
  );
}
