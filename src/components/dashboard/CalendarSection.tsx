'use client';
// Calendriers : reprise des fonctions de CalendarCard de l'application (cartes grégorien / hégirien,
// semaine en cours, concordance mois par mois et année par année), calculées avec le même code (src/shared/hijri.ts).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { formatHijriUmmAlQura, getHijriYearOverview, YEAR_ANCHORS } from '@/shared/hijri';
import { getTranslation, toArabicDigits } from '@/shared/i18n/translations';
import { getLocationCalendarDate, getLocationDateParts } from '@/shared/timeZoneUtils';
import CalendarDateJump from './CalendarDateJump';
import './calendar.css';

const L = {
  fr: {
    title: 'Calendrier',
    daysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    daysFull: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    hijriDays: ['Al-Ahad', 'Al-Ithnayn', 'Ath-Thoulatha', "Al-Arba'a", 'Al-Khamis', "Al-Joumou'a", 'As-Sabt'],
    months: ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'],
    monthsShort: ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'],
    week: 'Semaine', goto: 'Aller à une date', step: '±1j', prev: 'Jour précédent', next: 'Jour suivant',
    monthTitle: 'CONCORDANCE MOIS PAR MOIS', yearTitle: 'CONCORDANCE ANNÉE PAR ANNÉE', monthsBtn: 'Mois', yearsBtn: 'Années', d: 'j', days: 'jours',
  },
  en: {
    title: 'Calendar',
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    daysFull: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    hijriDays: ['Al-Ahad', 'Al-Ithnayn', 'Ath-Thulatha', "Al-Arba'a", 'Al-Khamis', "Al-Jumu'ah", 'As-Sabt'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    week: 'Week', goto: 'Go to a date', step: '±1d', prev: 'Previous day', next: 'Next day',
    monthTitle: 'MONTH-BY-MONTH CONCORDANCE', yearTitle: 'YEAR-BY-YEAR CONCORDANCE', monthsBtn: 'Months', yearsBtn: 'Years', d: 'd', days: 'days',
  },
  ar: {
    title: 'التقويم',
    daysShort: ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'],
    daysFull: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    hijriDays: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    monthsShort: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    week: 'الأسبوع', goto: 'الانتقال إلى تاريخ', step: '±يوم', prev: 'اليوم السابق', next: 'اليوم التالي',
    monthTitle: 'التوافق شهراً بشهر', yearTitle: 'التوافق سنة بسنة', monthsBtn: 'أشهر', yearsBtn: 'سنوات', d: 'ج', days: 'يوماً',
  },
} as const;

const YEARS = [1444, 1445, 1446, 1447, 1448, 1449, 1450, 1451, 1452];

type Ymd = { y: number; m: number; d: number };

/** Centre horizontalement l'élément actif dans son ruban, sans faire défiler la page. */
function centerIn(box: HTMLElement | null) {
  const el = box?.querySelector<HTMLElement>('[data-active="true"]');
  if (!box || !el) return;
  const b = box.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  box.scrollBy({ left: r.left + r.width / 2 - (b.left + b.width / 2), behavior: 'smooth' });
}

export default function CalendarSection({ locale, now, timeZone }: { locale: Locale; now: Date; timeZone: string }) {
  const lang = locale as 'fr' | 'en' | 'ar';
  const s = L[lang];
  const t = getTranslation(lang);
  const ar = lang === 'ar';
  const dig = (n: number | string) => (ar ? toArabicDigits(n) : String(n));
  const mk = (y: number, m: number, d: number) => getLocationCalendarDate(y, m, d, timeZone, 0);

  const today = getLocationDateParts(now, timeZone, 0);
  const todayKey = `${today.year}-${today.month}-${today.day}`;
  // null = « aujourd'hui » : la sélection suit le jour du lieu (passage de minuit compris), comme dans l'application.
  const [picked, setPicked] = useState<Ymd | null>(null);
  const [mode, setMode] = useState<'month' | 'year'>('month');
  const [jump, setJump] = useState(false);
  const sel: Ymd = picked ?? { y: today.year, m: today.month, d: today.day };
  const isToday = sel.y === today.year && sel.m === today.month && sel.d === today.day;

  const pick = (y: number, m: number, d: number) => {
    const n = new Date(Date.UTC(y, m - 1, d)); // normalise (jour -1, +1…)
    const v = { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate() };
    setPicked(v.y === today.year && v.m === today.month && v.d === today.day ? null : v);
  };

  const selDate = mk(sel.y, sel.m, sel.d);
  const weekday = new Date(Date.UTC(sel.y, sel.m - 1, sel.d)).getUTCDay();
  const hijri = useMemo(() => formatHijriUmmAlQura(selDate, lang, 0, timeZone, 0), [sel.y, sel.m, sel.d, lang, timeZone]); // eslint-disable-line react-hooks/exhaustive-deps

  const week = useMemo(() => {
    return [-3, -2, -1, 0, 1, 2, 3].map((off) => {
      const n = new Date(Date.UTC(sel.y, sel.m - 1, sel.d + off));
      const y = n.getUTCFullYear(), m = n.getUTCMonth() + 1, d = n.getUTCDate();
      const h = formatHijriUmmAlQura(mk(y, m, d), lang, 0, timeZone, 0);
      const wd = n.getUTCDay();
      return { y, m, d, wd, h, isSel: off === 0, isToday: y === today.year && m === today.month && d === today.day };
    });
  }, [sel.y, sel.m, sel.d, lang, timeZone, todayKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const isoWeek = useMemo(() => {
    const d = new Date(Date.UTC(sel.y, sel.m - 1, sel.d));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const start = Date.UTC(d.getUTCFullYear(), 0, 1);
    return Math.ceil(((d.getTime() - start) / 86400000 + 1) / 7);
  }, [sel.y, sel.m, sel.d]);

  const overview = useMemo(() => {
    try { return getHijriYearOverview(new Date(Date.UTC(sel.y, sel.m - 1, sel.d, 12))); } catch { return null; }
  }, [sel.y, sel.m, sel.d]);

  const years = useMemo(() => {
    if (mode !== 'year') return [];
    return YEARS.map((y) => {
      try {
        const anchor = new Date(YEAR_ANCHORS[y] + 'T12:00:00Z');
        const ov = getHijriYearOverview(anchor);
        const a = anchor.getUTCFullYear();
        const b = ov.months[11]?.endDate ? ov.months[11].endDate.getUTCFullYear() : a + 1;
        return { year: y, span: a === b ? `${a}` : `${a}–${b}`, total: ov.totalDays, anchor };
      } catch {
        return { year: y, span: `${y + 578}–${y + 579}`, total: 355, anchor: new Date(Date.UTC(y + 578, 0, 1, 12)) };
      }
    });
  }, [mode, hijri.year]);

  const ribbon = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = setTimeout(() => centerIn(ribbon.current), 80);
    return () => clearTimeout(id);
  }, [mode, hijri.monthIndex, hijri.year]);

  const event = ar ? hijri.specialEventAr : hijri.specialEvent;
  const icon = hijri.isWhiteDay ? '🌕' : hijri.isFriday ? '🕌' : '☪️';

  return (
    <div className="cal">
      <div className="cal-head">
        <div className="sky-times-section-header" style={{ margin: 0, flex: 1 }}>
          <h2 className="sky-times-title" style={{ margin: 0 }}>{s.title}</h2>
          <span className="sky-times-section-line" aria-hidden />
        </div>
        <div className="cal-nav">
          {!isToday && <button type="button" className="cal-chip cal-btn" onClick={() => setPicked(null)}>{t.todayLabel}</button>}
          <button type="button" className={`cal-chip cal-btn${jump ? ' is-on' : ''}`} aria-expanded={jump} onClick={() => setJump((v) => !v)}>📅 {s.goto}</button>
          <span className="cal-chip">{s.step}</span>
          <button type="button" className="cal-chip cal-btn" aria-label={s.prev} onClick={() => pick(sel.y, sel.m, sel.d - 1)}>{ar ? '›' : '‹'}</button>
          <button type="button" className="cal-chip cal-btn" aria-label={s.next} onClick={() => pick(sel.y, sel.m, sel.d + 1)}>{ar ? '‹' : '›'}</button>
        </div>
      </div>

      {jump && (
        <CalendarDateJump
          key={`${sel.y}-${sel.m}-${sel.d}`}
          locale={locale}
          timeZone={timeZone}
          gregorian={{ y: sel.y, m: sel.m, d: sel.d }}
          hijri={{ y: hijri.year, m: hijri.monthIndex, d: hijri.day }}
          onPick={pick}
          onClose={() => setJump(false)}
        />
      )}

      <div className="cal-dual">
        <div className="cal-block">
          <span className="cal-tag">☀️ {t.solarGregorian}</span>
          <span className="cal-big">{dig(sel.d)}</span>
          <strong>{s.daysFull[weekday]}</strong>
          <span className="cal-sub">{s.months[sel.m - 1]} {dig(sel.y)}</span>
        </div>
        <div className="cal-block">
          <span className="cal-tag cal-gold">🌙 {t.lunarHijri}</span>
          <span className="cal-big cal-gold">{dig(hijri.day)}</span>
          <strong>{s.hijriDays[weekday]}</strong>
          <span className="cal-sub">{ar ? `${hijri.monthNameAr} ${dig(hijri.year)} هـ` : `${hijri.monthName} ${hijri.year}`}</span>
        </div>
      </div>

      <div className="cal-strip-head">
        <span className="cal-tag">{t.weekSchedule}</span>
        <span className="cal-week-badge">📅 {s.week} {dig(isoWeek)}</span>
      </div>
      <div className="cal-strip">
        {week.map((w) => (
          <button
            key={`${w.y}-${w.m}-${w.d}`}
            type="button"
            className={`cal-day${w.isSel ? ' is-sel' : ''}${w.isToday ? ' is-today' : ''}${w.wd === 5 ? ' is-fri' : ''}`}
            onClick={() => pick(w.y, w.m, w.d)}
            aria-pressed={w.isSel}
          >
            <span className="cal-day-name">{s.daysShort[w.wd]}</span>
            <span className="cal-day-num">{dig(w.d)}</span>
            <span className={`cal-day-h${w.h.isWhiteDay ? ' is-white' : ''}`}>{dig(w.h.day)}</span>
            {w.isToday && <i className="cal-dot" />}
          </button>
        ))}
      </div>

      {event && (
        <div className="cal-event">
          <span aria-hidden>{icon}</span>
          <div>
            <div className="cal-event-main">{event}</div>
            {!ar && hijri.specialEventAr && <div className="cal-event-ar" dir="rtl">{hijri.specialEventAr}</div>}
          </div>
        </div>
      )}

      <div className="cal-strip-head" style={{ marginTop: 16 }}>
        <span className="cal-tag">{mode === 'month' ? s.monthTitle : s.yearTitle}</span>
        <div className="cal-nav">
          <button type="button" className={`cal-chip cal-btn${mode === 'month' ? ' is-on' : ''}`} onClick={() => setMode('month')}>{s.monthsBtn}</button>
          <button type="button" className={`cal-chip cal-btn${mode === 'year' ? ' is-on' : ''}`} onClick={() => setMode('year')}>{s.yearsBtn}</button>
        </div>
      </div>
      <div className="cal-ribbon" ref={ribbon}>
        {mode === 'month' && overview?.months.map((m) => {
          const on = m.monthIndex === hijri.monthIndex;
          const name = ar ? m.monthNameAr : lang === 'en' ? m.monthNameEn : m.monthNameFr;
          return (
            <button
              key={m.monthIndex}
              type="button"
              data-active={on}
              className={`cal-pill${on ? ' is-sel' : ''}`}
              onClick={() => pick(m.startDate.getUTCFullYear(), m.startDate.getUTCMonth() + 1, m.startDate.getUTCDate())}
            >
              <span className="cal-pill-top">
                <b>{dig(m.monthIndex)}. {name}</b>
                <small>{dig(m.daysInMonth)} {s.d}</small>
              </span>
              <span className="cal-pill-sub">
                {dig(m.startDate.getUTCDate())} {s.monthsShort[m.startDate.getUTCMonth()]} – {dig(m.endDate.getUTCDate())} {s.monthsShort[m.endDate.getUTCMonth()]}
              </span>
            </button>
          );
        })}
        {mode === 'year' && years.map((y) => {
          const on = y.year === hijri.year;
          return (
            <button
              key={y.year}
              type="button"
              data-active={on}
              className={`cal-pill${on ? ' is-sel' : ''}`}
              onClick={() => pick(y.anchor.getUTCFullYear(), y.anchor.getUTCMonth() + 1, y.anchor.getUTCDate())}
            >
              <span className="cal-pill-top">
                <b>{ar ? `${dig(y.year)} هـ` : `${y.year} AH`}</b>
                <small>{dig(y.total)} {s.days}</small>
              </span>
              <span className="cal-pill-sub">{dig(y.span)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
