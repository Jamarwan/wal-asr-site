'use client';
import { useEffect, useState } from 'react';
import type { Dict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import { num } from '@/i18n/config';
import { getAstronomicalHijriDate, type AstronomicalHijriDate } from '@shared/hijriUmmAlQura';

export default function HijriTool({ locale, d }: { locale: Locale; d: Dict }) {
  const t = d.hijri;
  const [date, setDate] = useState('');
  const [res, setRes] = useState<AstronomicalHijriDate | null>(null);

  useEffect(() => {
    const n = new Date();
    setDate(`${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`);
  }, []);

  useEffect(() => {
    if (!date) return;
    const [y, m, day] = date.split('-').map(Number);
    if (!y || !m || !day) return;
    try {
      setRes(getAstronomicalHijriDate(new Date(Date.UTC(y, m - 1, day, 12))));
    } catch {
      setRes(null);
    }
  }, [date]);

  const month = res ? (locale === 'ar' ? res.monthNameAr : locale === 'en' ? res.monthNameEn : res.monthNameFr) : '';
  return (
    <div>
      <div className="form">
        <label>
          {t.date}
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      {res && (
        <div className="card gold" style={{ marginTop: 24 }}>
          <p className="small muted" style={{ marginBottom: 4 }}>{t.result}</p>
          <p className="verdict">
            {num(res.day, locale)} {month} {num(res.year, locale)}{locale === 'ar' ? ' هـ' : ' AH'}
          </p>
          <p className="muted" style={{ marginBottom: 0 }}>
            {t.month} {month} : {num(res.daysInMonth, locale)} {t.days}. {t.sameRule}
          </p>
        </div>
      )}
      <p className="small muted" style={{ marginTop: 16 }}>{t.note}</p>
    </div>
  );
}
