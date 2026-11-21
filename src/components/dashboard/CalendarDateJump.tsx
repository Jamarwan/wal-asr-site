'use client';
// Saisie d'une date précise, avec conversion dans les deux sens (grégorien ⇄ hégirien Oumm al-Qura).
// Même logique que CalendarDateJump de l'application (src/shared/hijri.ts : hijriToGregorian, plage prise en charge).
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { formatHijriUmmAlQura, getHijriMonthLength, getSupportedGregorianRange, hijriToGregorian } from '@/shared/hijri';
import { toArabicDigits } from '@/shared/i18n/translations';
import { getLocationCalendarDate } from '@/shared/timeZoneUtils';

type Ymd = { y: number; m: number; d: number };
type Mode = 'greg' | 'hijri';

const T = {
  fr: {
    greg: 'Grégorien', hijri: 'Hégirien', day: 'Jour', month: 'Mois', year: 'Année', go: 'Afficher', equals: 'Équivaut à',
    invalid: 'Date inexistante.', out: (a: string, b: string) => `Date hors de la plage prise en charge (du ${a} au ${b}).`,
    days: ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'],
    months: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  },
  en: {
    greg: 'Gregorian', hijri: 'Hijri', day: 'Day', month: 'Month', year: 'Year', go: 'Show', equals: 'Equals',
    invalid: 'This date does not exist.', out: (a: string, b: string) => `Date outside the supported range (${a} to ${b}).`,
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  },
  ar: {
    greg: 'ميلادي', hijri: 'هجري', day: 'اليوم', month: 'الشهر', year: 'السنة', go: 'عرض', equals: 'يوافق',
    invalid: 'هذا التاريخ غير موجود.', out: (a: string, b: string) => `التاريخ خارج النطاق المدعوم (من ${a} إلى ${b}).`,
    days: ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  },
} as const;

const clean = (v: string) => v.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 0x0660)).replace(/\D/g, '');

export default function CalendarDateJump({
  locale, timeZone, gregorian, hijri, onPick, onClose,
}: { locale: Locale; timeZone: string; gregorian: Ymd; hijri: Ymd; onPick: (y: number, m: number, d: number) => void; onClose: () => void }) {
  const lang = locale as 'fr' | 'en' | 'ar';
  const t = T[lang];
  const ar = lang === 'ar';
  const num = (n: number | string) => (ar ? toArabicDigits(n) : String(n));
  const [mode, setMode] = useState<Mode>('greg');
  const [d, setD] = useState(String(gregorian.d));
  const [m, setM] = useState(String(gregorian.m));
  const [y, setY] = useState(String(gregorian.y));

  const fill = (md: Mode) => {
    const v = md === 'greg' ? gregorian : hijri;
    setD(String(v.d)); setM(String(v.m)); setY(String(v.y));
  };
  useEffect(() => { fill(mode); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const range = useMemo(() => getSupportedGregorianRange(), []);
  const iso = (dt: Date) => `${String(dt.getUTCDate()).padStart(2, '0')}/${String(dt.getUTCMonth() + 1).padStart(2, '0')}/${dt.getUTCFullYear()}`;

  const result = useMemo(() => {
    const dn = parseInt(d, 10), mn = parseInt(m, 10), yn = parseInt(y, 10);
    if (!d || !m || !y || [dn, mn, yn].some(Number.isNaN)) return { ok: false as const, msg: '' };
    const outMsg = t.out(iso(range.start), iso(range.end));
    if (mode === 'greg') {
      const dt = new Date(Date.UTC(yn, mn - 1, dn));
      if (mn < 1 || mn > 12 || dn < 1 || dt.getUTCFullYear() !== yn || dt.getUTCMonth() !== mn - 1 || dt.getUTCDate() !== dn) return { ok: false as const, msg: t.invalid };
      if (dt < range.start || dt > range.end) return { ok: false as const, msg: outMsg };
      const h = formatHijriUmmAlQura(getLocationCalendarDate(yn, mn, dn, timeZone, 0), lang, 0, timeZone, 0);
      return { ok: true as const, g: { y: yn, m: mn, d: dn }, text: ar ? `${num(h.day)} ${h.monthNameAr} ${num(h.year)} هـ` : `${h.day} ${h.monthName} ${h.year}` };
    }
    if (mn < 1 || mn > 12) return { ok: false as const, msg: t.invalid };
    if (getHijriMonthLength(yn, mn) === null) return { ok: false as const, msg: outMsg };
    const g = hijriToGregorian(yn, mn, dn);
    if (!g) return { ok: false as const, msg: t.invalid };
    return {
      ok: true as const,
      g: { y: g.getUTCFullYear(), m: g.getUTCMonth() + 1, d: g.getUTCDate() },
      text: `${t.days[g.getUTCDay()]} ${num(g.getUTCDate())} ${t.months[g.getUTCMonth()]} ${num(g.getUTCFullYear())}`,
    };
  }, [d, m, y, mode, lang, timeZone, range]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!result.ok) return;
    onPick(result.g.y, result.g.m, result.g.d);
    onClose();
  };
  const field = (label: string, v: string, set: (x: string) => void, max: number, grow: number) => (
    <label className="cal-field" style={{ flex: grow }}>
      <span className="cal-tag">{label}</span>
      <input inputMode="numeric" autoComplete="off" maxLength={max} value={v} onChange={(e) => set(clean(e.target.value).slice(0, max))} onFocus={(e) => e.currentTarget.select()} />
    </label>
  );

  return (
    <form className="cal-jump" onSubmit={submit}>
      <div className="cal-nav">
        {(['greg', 'hijri'] as Mode[]).map((md) => (
          <button key={md} type="button" className={`cal-chip cal-btn${mode === md ? ' is-on' : ''}`} onClick={() => { setMode(md); fill(md); }}>
            {md === 'greg' ? t.greg : t.hijri}
          </button>
        ))}
      </div>
      <div className="cal-fields">
        {field(t.day, d, setD, 2, 1)}
        {field(t.month, m, setM, 2, 1)}
        {field(t.year, y, setY, 4, 1.4)}
        <button type="submit" className="cal-chip cal-btn cal-go" disabled={!result.ok}>{t.go}</button>
      </div>
      <p className="cal-result" role="status" aria-live="polite">
        {result.ok ? <>{t.equals} : <strong>{result.text}</strong></> : result.msg}
      </p>
    </form>
  );
}
