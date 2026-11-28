'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as Astronomy from 'astronomy-engine';
import CalculationMethod from '@shared/adhan/CalculationMethod';
import type CalculationParameters from '@shared/adhan/CalculationParameters';
import { getLocationCalendarDate } from '@shared/timeZoneUtils';
import type { Locale } from '@/i18n/config';
import { toArabicDigits } from '@/shared/i18n/translations';
import { todayIso, type MethodKey, type PrayerKey } from '@/lib/prayer';
import { CONC_METHODS, CONC_TXT, CONC_UI, type ConcCtx, type ConcAstro } from '@/i18n/concordance';
import Icon from '../uaq/Icon';
import '../uaq/uaq.css';
import './concordance.css';

interface Props {
  locale: Locale;
  place: { name: string; lat: number; lon: number; timeZone: string };
  method: MethodKey;
  madhab: 'shafi' | 'hanafi';
  dateIso: string;
  /** Horaires affichés dans le tableau de la page (déjà calculés par PrayerTool) */
  times: Record<PrayerKey, Date>;
  /** Libellé de méthode du site, utilisé si l'application n'en a pas */
  methodFallback: string;
}

const hmFmt = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const hmsFmt = (tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });

/** Panneau « Harmonisation des éphémérides et du Fiqh » : astronomie pure (astronomy-engine) face aux horaires canoniques de la page. */
export default function ConcordancePanel({ locale, place, method, madhab, dateIso, times, methodFallback }: Props) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<number>(0);
  const topRef = useRef<HTMLDivElement>(null);
  const rtl = locale === 'ar';
  const ui = CONC_UI[locale];
  const T = CONC_TXT[locale];

  // Temps réel : l'heure du lieu bat à la seconde tant que le panneau est ouvert.
  useEffect(() => {
    if (!open) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [open]);

  const params = useMemo(() => {
    const factory = (CalculationMethod as unknown as Record<string, (() => CalculationParameters) | undefined>)[method];
    const p = (factory ?? CalculationMethod.MuslimWorldLeague)();
    return {
      fajrAngle: p.fajrAngle || 18,
      ishaAngle: p.ishaAngle || 17,
      ishaInterval: p.ishaInterval || 0,
      dhuhrBufferMin: ((p.methodAdjustments?.dhuhr || 0) + (p.adjustments?.dhuhr || 0)) || 1,
    };
  }, [method]);

  const astro = useMemo(() => {
    if (!open) return null;
    try {
      const [y, m, d] = dateIso.split('-').map(Number);
      const noon = getLocationCalendarDate(y, m, d, place.timeZone);
      const obs = new Astronomy.Observer(place.lat, place.lon, 0);
      const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, noon, -1);
      const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, noon, +1);
      const transit = Astronomy.SearchHourAngle(Astronomy.Body.Sun, obs, 0, noon);
      const alt = (dir: number, a: number): Date | null => {
        try { const r = Astronomy.SearchAltitude(Astronomy.Body.Sun, obs, dir, noon, dir === 1 ? -1 : 1, a); return r ? r.date : null; } catch { return null; }
      };
      const dawn18 = alt(+1, -18);
      const dusk18 = alt(-1, -18);
      const methodDawn = alt(+1, -params.fajrAngle);
      const methodDusk = params.ishaInterval > 0 ? null : alt(-1, -params.ishaAngle);
      const hm = hmFmt(place.timeZone);
      const hms = hmsFmt(place.timeZone);
      const f = (x: Date | null, full: boolean) => (x && !isNaN(x.getTime()) ? (full ? hms : hm).format(x) : full ? '--:--:--' : '--:--');
      const out: ConcAstro = {
        riseHM: f(rise?.date ?? null, false), riseHMS: f(rise?.date ?? null, true),
        setHM: f(set?.date ?? null, false), setHMS: f(set?.date ?? null, true),
        transitHM: f(transit?.time.date ?? null, false), transitHMS: f(transit?.time.date ?? null, true),
        dawn18HM: f(dawn18, false), dawn18HMS: f(dawn18, true),
        dusk18HM: f(dusk18, false), dusk18HMS: f(dusk18, true),
        methodDawnHMS: f(methodDawn, true), methodDuskHMS: f(methodDusk, true),
      };
      return out;
    } catch {
      return null;
    }
  }, [open, dateIso, place.lat, place.lon, place.timeZone, params.fajrAngle, params.ishaAngle, params.ishaInterval]);

  const prayers = useMemo(() => {
    const hm = hmFmt(place.timeZone);
    const g = (k: PrayerKey) => hm.format(times[k]);
    return { fajr: g('fajr'), sunrise: g('sunrise'), dhuhr: g('dhuhr'), asr: g('asr'), maghrib: g('maghrib'), isha: g('isha') };
  }, [times, place.timeZone]);

  const num = (v: string | number) => (rtl ? toArabicDigits(String(v)) : String(v));
  const isHanafi = madhab === 'hanafi';
  const label = CONC_METHODS[method]?.[locale] ?? methodFallback;

  const clock = now ? hmsFmt(place.timeZone).format(new Date(now)) : '';
  const isToday = dateIso === todayIso(place.timeZone);
  const nextKey = isToday && now
    ? (['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as PrayerKey[]).find((k) => times[k].getTime() > now)
    : undefined;

  const toggle = () => {
    if (open) topRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    setOpen((v) => !v);
  };

  let body: React.ReactNode = null;
  if (open) {
    if (!astro) {
      body = <div className="uaq-card"><p className="uaq-muted uaq-small">{ui.unavailable}</p></div>;
    } else {
      const c: ConcCtx = { num, astroTimes: astro, prayerTimes: prayers, methodDisplay: label, cityName: place.name, ...params, isHanafi };
      const { fajrAngle, ishaAngle, ishaInterval } = params;
      const sections: { n: number; title: string; a: [string, string]; b: [string, string] }[] = [
        { n: 1, title: T.s1Title(c), a: [T.s1CardLabel(), T.s1Card(c)], b: [T.s1PrayerLabel(c), fajrAngle === 18 ? T.s1Prayer18(c) : T.s1PrayerOther(c)] },
        { n: 2, title: T.s2Title(c), a: [T.s2AstroLabel(), T.s2Astro(c)], b: [T.s2FiqhLabel(), T.s2Fiqh(c)] },
        { n: 3, title: T.s3Title(c), a: [T.s3CardLabel(), T.s3Card(c)], b: [T.s3PrayerLabel(c), T.s3Prayer(c)] },
        { n: 4, title: T.s4Title(c), a: [T.s4AstroLabel(), T.s4Astro(c)], b: [T.s4FiqhLabel(), T.s4Fiqh(c)] },
        { n: 5, title: T.s5Title(c), a: [T.s5CardLabel(), T.s5Card(c)], b: [T.s5PrayerLabel(c), ishaInterval > 0 ? T.s5PrayerInterval(c) : ishaAngle === 18 ? T.s5Prayer18(c) : T.s5PrayerOther(c)] },
      ];
      const rows: { key: PrayerKey; name: string; astro: string; prayer: string; rule: string }[] = [
        { key: 'fajr', name: T.rFajr(), astro: `${num(astro.dawn18HM)} (-18°)`, prayer: prayers.fajr, rule: fajrAngle === 18 ? T.rFajr18(c) : T.rFajrOther(c) },
        { key: 'sunrise', name: T.rSunrise(), astro: `${num(astro.riseHM)} (${num(astro.riseHMS)})`, prayer: prayers.sunrise, rule: T.rSunriseRule() },
        { key: 'dhuhr', name: T.rDhuhr(), astro: `${num(astro.transitHM)} (${num(astro.transitHMS)})`, prayer: prayers.dhuhr, rule: T.rDhuhrRule(c) },
        { key: 'asr', name: T.rAsr(), astro: isHanafi ? ui.shadow2 : ui.shadow1, prayer: prayers.asr, rule: isHanafi ? T.rAsrHanafi() : T.rAsrMajority() },
        { key: 'maghrib', name: T.rMaghrib(), astro: `${num(astro.setHM)} (${num(astro.setHMS)})`, prayer: prayers.maghrib, rule: T.rMaghribRule() },
        { key: 'isha', name: T.rIsha(), astro: `${num(astro.dusk18HM)} (-18°)`, prayer: prayers.isha, rule: ishaInterval > 0 ? T.rIshaInterval(c) : ishaAngle === 18 ? T.rIsha18() : T.rIshaOther(c) },
      ];
      body = (
        <div className="uaq-card cp-card">
          <h3 className="cp-h">{T.header()}</h3>
          <p className="cp-intro">{T.intro(c)}</p>
          <div className="cp-badge"><Icon name="gauge" size={16} /><span>{T.badge(c)}</span></div>

          {sections.map((s) => (
            <section key={s.n} className="cp-rule">
              <div className="cp-rule-head"><span className="cp-num">{num(s.n)}</span><h4>{s.title}</h4></div>
              <div className="cp-sub">
                <p className="cp-sublabel is-cyan">{s.a[0]}</p>
                <p className="cp-body">{s.a[1]}</p>
                <p className="cp-sublabel is-ok">{s.b[0]}</p>
                <p className="cp-body">{s.b[1]}</p>
              </div>
            </section>
          ))}

          <div className="cp-table-head">
            <span className="cp-table-title"><Icon name="grid" size={14} />{T.tableTitle()}</span>
            {clock && <span className="cp-live" aria-live="off"><i aria-hidden="true" />{ui.live} · <span className="ltr">{num(clock)}</span></span>}
          </div>
          <div className="cp-table" role="table">
            <div className="cp-tr cp-th" role="row">
              <span>{T.colEvent()}</span><span className="is-cyan">{T.colAstro()}</span><span className="is-gold">{T.colPrayer()}</span><span>{T.colRule()}</span>
            </div>
            {rows.map((r) => (
              <div key={r.key} role="row" className={`cp-tr${r.key === nextKey ? ' is-next' : ''}`}>
                <b>{r.name}</b>
                <span className="is-cyan ltr">{r.astro}</span>
                <span className="is-gold ltr">{num(r.prayer)}</span>
                <span className="cp-rule-txt">{r.rule}</span>
              </div>
            ))}
          </div>
          {nextKey && <p className="uaq-muted uaq-tiny">{ui.next} : {T[({ fajr: 'rFajr', dhuhr: 'rDhuhr', asr: 'rAsr', maghrib: 'rMaghrib', isha: 'rIsha' } as const)[nextKey as 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha']]()} · <span className="ltr">{num(prayers[nextKey])}</span></p>}

          <button type="button" className="uaq-toggle" onClick={toggle}>
            <Icon name="chevron-up" size={15} /><span>{T.collapse()}</span>
          </button>
        </div>
      );
    }
  }

  return (
    <div className="uaq cp-wrap" ref={topRef}>
      <button type="button" className="uaq-toggle" aria-expanded={open} onClick={toggle}>
        <Icon name="scale" size={15} /><span>{T.cta()}</span><Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
      </button>
      {body}
    </div>
  );
}
