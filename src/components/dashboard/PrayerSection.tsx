'use client';
// Heures de prière : reprise du sélecteur Jour / Hebdo / Mois / Annuel de l'application (PrayerTimesList).
// La vue « Jour » est fournie par le tableau de bord (cartes + compte à rebours); les autres vues sont des tableaux
// calculés avec le même moteur (computePrayerTimes), la méthode, l'Asr et le fuseau du lieu choisi.
import { useMemo, useState, type ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import { computePrayerTimes, formatClock, type MethodKey, type PrayerKey } from '@/lib/prayer';
import { formatHijriUmmAlQura } from '@/shared/hijri';
import { getTranslation, toArabicDigits } from '@/shared/i18n/translations';
import { getLocationCalendarDate, getLocationDateParts } from '@/shared/timeZoneUtils';
import './prayer-section.css';

type Mode = 'day' | 'week' | 'month' | 'year';
const KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const S = {
  fr: {
    names: ['Fajr', 'Chourouq', 'Dhouhr', 'Asr', 'Maghrib', 'Icha'],
    today: "Aujourd'hui", friday: "Jumu'ah / Blanc",
    weekOf: (a: string, b: string, m: string) => `Semaine du ${a} au ${b} ${m}`, weekSub: '7 jours canoniques', weekTitle: 'Tableau hebdomadaire',
    monthTitle: (m: string, y: string) => `Calendrier de ${m} ${y}`, monthSub: (n: string) => `${n} jours · Concordance Oumm al-Qura`, monthTable: (n: string) => `${n} jours · Horaires précis de prière`,
    year: (y: string) => `Année ${y}`, yearSub: 'Tableau des 12 mois astronomiques & islamiques', open: 'Ouvrir le tableau du mois →',
    prev: 'Précédent', next: 'Suivant', nowBtn: "Aujourd'hui",
  },
  en: {
    names: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'],
    today: 'Today', friday: "Jumu'ah / White Days",
    weekOf: (a: string, b: string, m: string) => `Week of ${a} to ${b} ${m}`, weekSub: '7 canonical days', weekTitle: 'Weekly table',
    monthTitle: (m: string, y: string) => `${m} ${y} calendar`, monthSub: (n: string) => `${n} days · Umm al-Qura concordance`, monthTable: (n: string) => `${n} days · Precise prayer times`,
    year: (y: string) => `Year ${y}`, yearSub: 'Table of the 12 astronomical & Islamic months', open: 'Open the month table →',
    prev: 'Previous', next: 'Next', nowBtn: 'Today',
  },
  ar: {
    names: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
    today: 'اليوم', friday: 'الجمعة / البيض',
    weekOf: (a: string, b: string, m: string) => `أسبوع ${a} إلى ${b} ${m}`, weekSub: '٧ أيام شرعية', weekTitle: 'جدول الأسبوع',
    monthTitle: (m: string, y: string) => `إمساكية شهر ${m} ${y}`, monthSub: (n: string) => `${n} يوماً · تقويم أم القرى`, monthTable: (n: string) => `${n} يوماً · مواقيت الصلاة الدقيقة`,
    year: (y: string) => `عام ${y}`, yearSub: 'إمساكية الـ ١٢ شهراً الفلكية والشرعية', open: '← فتح جدول الشهر',
    prev: 'السابق', next: 'التالي', nowBtn: 'اليوم',
  },
} as const;

const CAL_LABELS = {
  fr: {
    daysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
  },
  en: {
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  },
  ar: {
    daysShort: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  },
} as const;

type Ymd = { y: number; m: number; d: number };
const iso = (v: Ymd) => `${v.y}-${String(v.m).padStart(2, '0')}-${String(v.d).padStart(2, '0')}`;
const addDays = (v: Ymd, n: number): Ymd => { const x = new Date(Date.UTC(v.y, v.m - 1, v.d + n)); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };

export default function PrayerSection({
  locale, title, lat, lon, timeZone, method, madhab, now, children,
}: { locale: Locale; title: string; lat: number; lon: number; timeZone: string; method: MethodKey; madhab: 'shafi' | 'hanafi'; now: Date; children: ReactNode }) {
  const lang = locale as 'fr' | 'en' | 'ar';
  const t = getTranslation(lang);
  const s = S[lang];
  const cal = CAL_LABELS[lang];
  const ar = lang === 'ar';
  const dig = (n: number | string) => (ar ? toArabicDigits(n) : String(n));

  const tp = getLocationDateParts(now, timeZone, 0);
  const today: Ymd = { y: tp.year, m: tp.month, d: tp.day };
  const todayKey = iso(today);
  const [mode, setMode] = useState<Mode>('day');
  const [sel, setSel] = useState<Ymd | null>(null); // null = suit « aujourd'hui »
  const cur = sel ?? today;
  const isCurToday = iso(cur) === todayKey;

  const row = (v: Ymd) => {
    const d = getLocationCalendarDate(v.y, v.m, v.d, timeZone, 0);
    const out = computePrayerTimes({ lat, lon, timeZone, dateIso: iso(v), method, madhab });
    const h = formatHijriUmmAlQura(d, lang, 0, timeZone, 0);
    const wd = new Date(Date.UTC(v.y, v.m - 1, v.d)).getUTCDay();
    return {
      v, wd, isToday: iso(v) === todayKey, isFriday: wd === 5,
      hijriDay: h.day, hijriMonth: h.monthName, isWhite: h.isWhiteDay,
      times: KEYS.map((k) => { try { return formatClock(out.times[k], timeZone, lang); } catch { return '—'; } }),
    };
  };

  const week = useMemo(() => {
    if (mode !== 'week') return [];
    const wd = new Date(Date.UTC(cur.y, cur.m - 1, cur.d)).getUTCDay();
    const monday = addDays(cur, (wd === 0 ? -6 : 1) - wd);
    return Array.from({ length: 7 }, (_, i) => row(addDays(monday, i)));
  }, [mode, iso(cur), lat, lon, timeZone, method, madhab, lang, todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const month = useMemo(() => {
    if (mode !== 'month') return [];
    const n = new Date(Date.UTC(cur.y, cur.m, 0)).getUTCDate();
    return Array.from({ length: n }, (_, i) => row({ y: cur.y, m: cur.m, d: i + 1 }));
  }, [mode, cur.y, cur.m, lat, lon, timeZone, method, madhab, lang, todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const year = useMemo(() => {
    if (mode !== 'year') return [];
    return (cal.months as readonly string[]).map((name, i) => {
      const first = row({ y: cur.y, m: i + 1, d: 1 });
      const last = row({ y: cur.y, m: i + 1, d: new Date(Date.UTC(cur.y, i + 1, 0)).getUTCDate() });
      const mid = row({ y: cur.y, m: i + 1, d: 15 });
      return { i, name, hijriMonth: mid.hijriMonth, fajr: `${first.times[0]} → ${last.times[0]}`, maghrib: `${first.times[4]} → ${last.times[4]}` };
    });
  }, [mode, cur.y, lat, lon, timeZone, method, madhab, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const shift = (dir: -1 | 1) => {
    const n = mode === 'week' ? addDays(cur, dir * 7)
      : mode === 'month' ? (() => { const x = new Date(Date.UTC(cur.y, cur.m - 1 + dir, 1)); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: 1 }; })()
      : { y: cur.y + dir, m: cur.m, d: 1 };
    setSel(iso(n) === todayKey ? null : n);
  };
  const sub = mode === 'day' ? t.dailyViewSub : mode === 'week' ? t.weeklyViewSub : mode === 'month' ? t.monthlyViewSub : t.annualViewSub;
  const modes: { key: Mode; label: string }[] = [
    { key: 'day', label: t.viewDay }, { key: 'week', label: t.viewWeek }, { key: 'month', label: t.viewMonth }, { key: 'year', label: t.viewYear },
  ];

  let navTitle = '', navSub = '', tableTitle = '', tableSub = '';
  if (mode === 'week' && week.length) {
    const a = week[0].v, b = week[6].v;
    const mShort = cal.months[b.m - 1].slice(0, 4);
    navTitle = s.weekOf(dig(a.d), dig(b.d), mShort); navSub = `${dig(cur.y)} · ${s.weekSub}`;
    tableTitle = s.weekTitle; tableSub = navTitle;
  } else if (mode === 'month') {
    navTitle = `${cal.months[cur.m - 1]} ${dig(cur.y)}`; navSub = s.monthSub(dig(month.length));
    tableTitle = s.monthTitle(cal.months[cur.m - 1], dig(cur.y)); tableSub = s.monthTable(dig(month.length));
  } else if (mode === 'year') {
    navTitle = s.year(dig(cur.y)); navSub = s.yearSub;
  }

  const table = (rows: ReturnType<typeof row>[]) => (
    <div className="pt-table-card">
      <div className="pt-table-head">
        <div><strong>{tableTitle}</strong><div className="pt-muted">{tableSub}</div></div>
        <div className="pt-legend">
          <span><i className="pt-dot pt-dot-today" />{s.today}</span>
          <span><i className="pt-dot pt-dot-gold" />{s.friday}</span>
        </div>
      </div>
      <div className="pt-scroll">
        <table className="pt-table">
          <thead>
            <tr>
              <th className="pt-col-date">{t.tableDateCol}</th>
              <th className="pt-col-hijri">{t.tableHijriCol}</th>
              {(s.names as readonly string[]).map((n) => <th key={n}>{n}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={iso(r.v)} className={r.isToday ? 'is-today' : ''}>
                <td className="pt-col-date">
                  <span className={r.isFriday ? 'pt-fri' : ''}>{cal.daysShort[r.wd]} {dig(r.v.d)}</span>
                  <small>{cal.months[r.v.m - 1].slice(0, 4)}</small>
                </td>
                <td className={`pt-col-hijri${r.isWhite ? ' pt-white' : ''}`}>{dig(r.hijriDay)} {r.hijriMonth.slice(0, 7)}</td>
                {r.times.map((x, i) => <td key={i} className={`pt-time${i === 1 ? ' pt-dim' : ''}`}><span className="ltr">{x}</span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="pt">
      <div className="pt-head">
        <div className="pt-title">
          <div className="sky-times-section-header" style={{ margin: 0 }}>
            <h2 className="sky-times-title">{title}</h2>
            <span className="sky-times-section-line" aria-hidden />
          </div>
          <span className="pt-muted">{sub}</span>
        </div>
        <div className="pt-switch" role="tablist">
          {modes.map((m) => (
            <button key={m.key} type="button" role="tab" aria-selected={mode === m.key} className={mode === m.key ? 'is-on' : ''} onClick={() => setMode(m.key)}>{m.label}</button>
          ))}
        </div>
      </div>

      {mode === 'day' ? children : (
        <>
          <div className="pt-nav">
            <button type="button" className="pt-arrow" aria-label={s.prev} onClick={() => shift(-1)}>{ar ? '›' : '‹'}</button>
            <div className="pt-nav-label">
              <strong>{navTitle}</strong>
              <span className="pt-muted">{navSub}</span>
              {!isCurToday && <button type="button" className="pt-today" onClick={() => setSel(null)}>{s.nowBtn}</button>}
            </div>
            <button type="button" className="pt-arrow" aria-label={s.next} onClick={() => shift(1)}>{ar ? '‹' : '›'}</button>
          </div>
          {mode === 'week' && table(week)}
          {mode === 'month' && table(month)}
          {mode === 'year' && (
            <div className="pt-year">
              {year.map((m) => (
                <button key={m.i} type="button" className={`pt-year-card${m.i === cur.m - 1 ? ' is-sel' : ''}`} onClick={() => { setSel({ y: cur.y, m: m.i + 1, d: 1 }); setMode('month'); }}>
                  <span className="pt-year-top"><b>{m.name}</b><em>{m.hijriMonth.slice(0, 10)}</em></span>
                  <span className="pt-year-row"><span className="pt-muted">{ar ? 'الفجر :' : 'Fajr :'}</span> <span className="ltr">{m.fajr}</span></span>
                  <span className="pt-year-row"><span className="pt-muted">{ar ? 'المغرب :' : 'Maghrib :'}</span> <span className="ltr">{m.maghrib}</span></span>
                  <span className="pt-year-open">{s.open}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
