'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getHijriYearOverview, HIJRI_MONTHS, type HijriMonthSummary, type HijriYearOverview } from '@/shared/hijriUmmAlQura';
import { toArabicDigits } from '@/shared/i18n/translations';
import { fetchOnlineUmmAlQuraVerification, getCachedHijriVerification, type HijriOnlineVerification } from '@/shared/hijriSyncService';
import { UAQ_TEXTS } from '@/shared/ummAlQuraTexts';
import KaabaObservatory from './KaabaObservatory';
import Icon from './Icon';
import * as Astronomy from 'astronomy-engine';
import KaabaBanner from './KaabaBanner';
import MoonAtInstant from './MoonAtInstant';
import NakedEyeVisibility from './NakedEyeVisibility';
import { KAABA_COORDINATES } from '@/shared/compass/qiblaMath';
import useKaabaWeather from './useKaabaWeather';
import './uaq.css';

const HEAD = {
  fr: { top: 'CALCUL DU MOIS LUNAIRE ·', name: 'OUMM AL-QURA', year: 'Année hégirienne active :', days: 'jours', day: 'jours', first: '1er', note: 'Ce critère est calendaire : il ne dit pas que le croissant sera visible à l’œil nu. Pour la visibilité, voir le calculateur plus bas.' },
  en: { top: 'LUNAR MONTH CALCULATION ·', name: 'UMM AL-QURA', year: 'Active Hijri Year:', days: 'days', day: 'days', first: '1st', note: 'This criterion is calendar-based: it does not mean the crescent will be visible to the naked eye. For visibility, see the calculator below.' },
  ar: { top: 'حساب بداية الشهر القمري ·', name: 'تقويم أم القرى', year: 'السنة الهجرية النشطة :', days: 'يوماً', day: 'يوماً', first: '١', note: 'هذا المعيار تقويمي: لا يعني أن الهلال سيكون مرئيًا بالعين المجردة. لمعرفة إمكانية الرؤية، انظر الحاسبة أدناه.' },
} as const;

type AstroEvent = 'conjunction' | 'sunset' | 'moonset' | 'lag';
const EV = {
  fr: { conjunction: ['Conjonction géocentrique', 'Alignement Soleil-Lune'], sunset: ['Coucher du soleil à La Mecque', 'Soleil à l’horizon (0°)'], moonset: ['Coucher de la lune à La Mecque', 'Lune à l’horizon (0°)'], lag: ['Durée de présence (المكث)', 'Position du croissant au coucher du soleil'] },
  en: { conjunction: ['Geocentric Conjunction', 'Sun-Moon Alignment'], sunset: ['Sunset in Makkah', 'Sun at Horizon (0°)'], moonset: ['Moonset in Makkah', 'Moon at Horizon (0°)'], lag: ['Moon Lag Time', 'Crescent position at sunset'] },
  ar: { conjunction: ['الاقتران المركزي', 'محاذاة الشمس والقمر'], sunset: ['غروب الشمس بمكة', 'الشمس في الأفق (٠°)'], moonset: ['غروب القمر بمكة', 'القمر في الأفق (٠°)'], lag: ['مدة المكث', 'موقع الهلال عند غروب الشمس'] },
} as const;

const makkahClock = (d: Date | null, lang: Locale) => {
  if (!d) return '--:--';
  const m = new Date(d.getTime() + 3 * 3600000);
  const s = `${String(m.getUTCHours()).padStart(2, '0')}:${String(m.getUTCMinutes()).padStart(2, '0')}`;
  return lang === 'ar' ? toArabicDigits(s) : s;
};
const bcp = (l: Locale) => (l === 'ar' ? 'ar-SA' : l === 'en' ? 'en-US' : 'fr-FR');
const makkahDate = (d: Date | null, lang: Locale) => {
  if (!d) return '---';
  const m = new Date(d.getTime() + 3 * 3600000);
  const s = m.toLocaleDateString(bcp(lang), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return lang === 'ar' ? toArabicDigits(s) : s;
};
/** Heure de la bannière (La Mecque, UTC+3) : horloge en direct, ou instant figé de l'événement simulé. */
function BannerClock({ locale, sim }: { locale: Locale; sim: Date | null }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    if (sim) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [sim]);
  const d = sim ?? now;
  const rtl = locale === 'ar';
  const label = sim ? (locale === 'fr' ? 'Simulation' : locale === 'en' ? 'Simulation' : 'محاكاة') : (locale === 'fr' ? 'Direct' : locale === 'en' ? 'Live' : 'مباشر');
  if (!d) return <p className="uaq-muted uaq-small" aria-busy="true">&nbsp;</p>;
  const day = d.toLocaleDateString(bcp(locale), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Riyadh' });
  const hms = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: sim ? undefined : '2-digit', hourCycle: 'h23', timeZone: 'Asia/Riyadh' }).format(d);
  const txt = `${day} · ${hms} UTC+3`;
  return (
    <p className={`uaq-clockline${sim ? ' is-sim' : ''}`}>
      <i className="uaq-clockdot" aria-hidden="true" />
      <b>{label}</b>
      <span className="ltr">{rtl ? toArabicDigits(txt) : txt}</span>
    </p>
  );
}
const dateSpan = (a: Date, b: Date, lang: Locale) => {
  // Les dates du calendrier sont à midi UTC : on les formate en UTC pour que le jour ne dépende pas du fuseau du visiteur.
  const s1 = a.toLocaleDateString(bcp(lang), { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const s2 = b.toLocaleDateString(bcp(lang), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return lang === 'ar' ? `${toArabicDigits(s1)} – ${toArabicDigits(s2)}` : `${s1} – ${s2}`;
};
const monthName = (m: HijriMonthSummary, lang: Locale) => (lang === 'ar' ? m.monthNameAr : lang === 'en' ? m.monthNameEn : m.monthNameFr);

export default function UmmAlQuraSection({ locale }: { locale: Locale }) {
  const t = UAQ_TEXTS[locale] ?? UAQ_TEXTS.fr;
  const h = HEAD[locale];
  const rtl = locale === 'ar';
  const dg = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));

  const [today, setToday] = useState<Date | null>(null);
  const [verif, setVerif] = useState<HijriOnlineVerification | null>(null);
  const [tableOpen, setTableOpen] = useState(false);
  const [expOpen, setExpOpen] = useState(false);
  const [selIdx, setSelIdx] = useState<number | null>(null);
  const [event, setEvent] = useState<AstroEvent | null>(null);
  const weather = useKaabaWeather();
  const ribbon = useRef<HTMLDivElement>(null);

  useEffect(() => setToday(new Date()), []);
  const dayKey = today ? `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}` : '';

  useEffect(() => {
    if (!today) return;
    let alive = true;
    getCachedHijriVerification().then((c) => { if (alive && c) setVerif(c); }).catch(() => {});
    fetchOnlineUmmAlQuraVerification(today).then((v) => { if (alive) setVerif(v); }).catch(() => {});
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayKey]);

  const offset = verif?.offsetFromAstro ?? 0;
  const adjusted = useMemo(() => (today ? new Date(today.getTime() + offset * 86400000) : null), [today, offset]);
  const overview: HijriYearOverview | null = useMemo(() => (adjusted ? getHijriYearOverview(adjusted) : null), [adjusted]);

  const currentIdx = overview?.currentMonthIndex ?? 1;
  const selectedIndex = selIdx ?? currentIdx;
  const month: HijriMonthSummary | null = overview
    ? overview.months.find((m) => m.monthIndex === selectedIndex) ?? overview.months[currentIdx - 1] ?? overview.months[0]! : null;

  // Centre le mois actif dans le bandeau défilant.
  useEffect(() => {
    const box = ribbon.current;
    const el = box?.querySelector<HTMLElement>(`[data-m="${selectedIndex}"]`);
    if (!box || !el) return;
    const bb = box.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    box.scrollBy({ left: er.left + er.width / 2 - (bb.left + bb.width / 2), behavior: 'smooth' });
  }, [selectedIndex, overview]);

  const crit = month?.criterion;
  const lagAbs = crit ? Math.abs(crit.lagMinutes).toFixed(1) : '0';
  const lagFmt = dg(lagAbs);
  const lagStr = crit ? `${crit.lagMinutes > 0 ? '+' : '-'}${lagFmt}` : '';

  // Événement affiché sur la bannière de simulation : heure, titre et sous-titre.
  const sim = useMemo(() => {
    if (!crit || !event) return null;
    const dates: Record<AstroEvent, Date | null> = { conjunction: crit.conjunctionDate, sunset: crit.sunsetMecca, moonset: crit.moonsetMecca, lag: crit.sunsetMecca };
    const tail: Record<AstroEvent, string> = {
      conjunction: makkahClock(crit.conjunctionDate, locale), sunset: makkahClock(crit.sunsetMecca, locale), moonset: makkahClock(crit.moonsetMecca, locale),
      lag: `${lagStr} ${rtl ? 'د' : 'min'}`,
    };
    const [a, b] = EV[locale][event];
    const when = dates[event] ?? crit.sunsetMecca;
    const subtitle = `${b} · ${makkahDate(crit.sunsetMecca, locale)}`;
    let note: string | null = null;
    if (event === 'conjunction') {
      // La conjonction est un alignement vu du centre de la Terre : on dit où sont réellement les deux astres au-dessus de La Mecque.
      try {
        const obs = new Astronomy.Observer(KAABA_COORDINATES.latitude, KAABA_COORDINATES.longitude, KAABA_COORDINATES.elevation);
        const alt = (body: Astronomy.Body) => { const eq = Astronomy.Equator(body, when, obs, true, true); return Astronomy.Horizon(when, obs, eq.ra, eq.dec, 'normal').altitude; };
        const sA = alt(Astronomy.Body.Sun), mA = alt(Astronomy.Body.Moon);
        const f = (v: number) => { const x = `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(0)}°`; return rtl ? toArabicDigits(x) : x; };
        const both = sA < 0 && mA < 0;
        const nm = locale === 'fr' ? ['Soleil', 'Lune'] : locale === 'en' ? ['Sun', 'Moon'] : ['الشمس', 'القمر'];
        const where = `${nm[0]} ${f(sA)} · ${nm[1]} ${f(mA)}`;
        note = locale === 'fr' ? (both ? `Soleil et Lune alignés sous l’horizon (${where}) : non observable.` : `Alignement au-dessus de l’horizon (${where}), mais Lune noyée dans la lumière du Soleil : non observable.`)
          : locale === 'en' ? (both ? `Sun and Moon aligned below the horizon (${where}): not observable.` : `Alignment above the horizon (${where}), but the Moon is lost in the Sun’s glare: not observable.`)
          : (both ? `الشمس والقمر متحاذيان تحت الأفق (${where}): غير قابل للرصد.` : `المحاذاة فوق الأفق (${where})، لكن القمر يضيع في وهج الشمس: غير قابل للرصد.`);
      } catch { /* sous-titre par défaut */ }
    }
    return { date: when, title: `${a} · ${tail[event]}`, subtitle, note };
  }, [crit, event, locale, lagStr, rtl]);

  if (!overview || !month || !crit) return <div className="uaq" aria-busy="true" />;

  const is29 = crit.daysInMonth === 29;
  const nextIdx = month.monthIndex === 12 ? 1 : month.monthIndex + 1;
  const nextMeta = HIJRI_MONTHS[nextIdx - 1];
  const nextName = locale === 'ar' ? nextMeta?.ar : locale === 'en' ? nextMeta?.en : nextMeta?.fr;
  const religious = locale === 'ar' ? month.authorityAudit.religiousSignificanceAr : locale === 'en' ? month.authorityAudit.religiousSignificanceEn : month.authorityAudit.religiousSignificanceFr;
  const statusLabel = (s: string) => (s === 'current' ? t.statusCurrent : s === 'past' ? t.statusPast : t.statusUpcoming);
  const pick = (m: HijriMonthSummary) => { setSelIdx(m.monthIndex); setEvent(null); };

  const cells: { key: AstroEvent; icon: string; label: string; value: string; tone: string }[] = [
    { key: 'conjunction', icon: 'sparkles', label: t.conjunctionLabel, value: makkahClock(crit.conjunctionDate, locale), tone: 'gold' },
    { key: 'sunset', icon: 'sunset', label: t.sunsetMeccaLabel, value: makkahClock(crit.sunsetMecca, locale), tone: 'gold' },
    { key: 'moonset', icon: 'moon', label: t.moonsetMeccaLabel, value: makkahClock(crit.moonsetMecca, locale), tone: 'cyan' },
    { key: 'lag', icon: 'clock', label: t.lagLabel, value: `${lagStr} ${rtl ? 'د' : 'min'}`, tone: crit.lagMinutes > 0 ? 'ok' : 'bad' },
  ];

  const apiState = verif?.status === 'verified_match' ? 'ok' : verif?.status === 'official_offset_applied' ? 'warn' : 'off';

  return (
    <div className="uaq">
      <KaabaObservatory locale={locale} weather={weather} datum={t.meccaDatum} coords={t.meccaCoords} />

      <div className="uaq-annual">
        <h2 className="uaq-h">{t.annualTitle}</h2>
        <p className="uaq-muted uaq-small">{t.annualSub}</p>
        <div className="uaq-yearrow">
          <b>{h.year}</b>
          <span className="uaq-badge">{dg(overview.year)} {rtl ? 'هـ' : 'AH'} · {dg(overview.totalDays)} {h.days}</span>
        </div>
      </div>

      <div className="uaq-ribbon" ref={ribbon} role="tablist">
        {overview.months.map((m) => {
          const cur = m.lifecycleStatus === 'current';
          const past = m.lifecycleStatus === 'past';
          return (
            <button key={m.monthIndex} type="button" role="tab" aria-selected={m.monthIndex === month.monthIndex} data-m={m.monthIndex}
              className={`uaq-mpill${m.monthIndex === month.monthIndex ? ' is-sel' : ''}${cur ? ' is-cur' : ''}`} onClick={() => pick(m)}>
              <span>{dg(m.monthIndex)}.</span>
              <span className="uaq-mname">{monthName(m, locale)}</span>
              {cur ? <i className="uaq-cdot" /> : past ? <Icon name="check-circle" size={12} /> : m.authorityAudit.isReligiousObservationMonth ? <Icon name="crescent" size={11} /> : null}
            </button>
          );
        })}
      </div>

      <div className="uaq-card">
        <div className="uaq-selhead">
          <div>
            <div className="uaq-selname">{monthName(month, locale)}</div>
            <div className="uaq-muted uaq-small">{dateSpan(month.startDate, month.endDate, locale)} ({dg(month.daysInMonth)} {h.days})</div>
          </div>
          <span className="uaq-badge">{statusLabel(month.lifecycleStatus)}</span>
        </div>
        {religious && <div className="uaq-relig"><Icon name="crescent" size={13} /><span>{religious}</span></div>}
      </div>

      <div>
        <div className="uaq-exam"><Icon name="activity" size={14} /><b>{t.monthExamTitle}</b></div>
        <BannerClock locale={locale} sim={sim ? sim.date : null} />
      </div>
      <div className="uaq-simbanner"><KaabaBanner locale={locale} weather={weather} simulation={sim} onLive={() => setEvent(null)} /></div>
      <p className="uaq-muted uaq-small">{t.monthExamSub} · {makkahDate(crit.sunsetMecca, locale)}</p>
      {sim?.note && <p className="uaq-simnote"><Icon name="alert-circle" size={13} />{sim.note}</p>}
      <div className="uaq-cells">
        {cells.map((c) => (
          <button key={c.key} type="button" className={`uaq-cell tone-${c.tone}${event === c.key ? ' is-on' : ''}`} aria-pressed={event === c.key} onClick={() => setEvent((p) => (p === c.key ? null : c.key))}>
            <span className="uaq-cell-top"><Icon name={c.icon} size={13} /><span className="uaq-cell-l">{c.label}</span>{event === c.key && <Icon name="eye" size={12} />}</span>
            <b className="uaq-cell-v ltr">{c.value}</b>
          </button>
        ))}
      </div>
      {sim && <MoonAtInstant locale={locale} date={sim.date} />}
      {crit.sunsetMecca && <NakedEyeVisibility locale={locale} date={crit.sunsetMecca} lat={KAABA_COORDINATES.latitude} lon={KAABA_COORDINATES.longitude} elevation={KAABA_COORDINATES.elevation} />}

      <div className="uaq-card uaq-conds">
        <div className="uaq-cond"><Icon name={crit.conjunctionBeforeSunset ? 'check-circle' : 'x-circle'} size={18} className={crit.conjunctionBeforeSunset ? 'tone-ok' : 'tone-bad'} /><span>{t.condition1Title}</span></div>
        <hr className="uaq-hr" />
        <div className="uaq-cond"><Icon name={crit.moonsetAfterSunset ? 'check-circle' : 'x-circle'} size={18} className={crit.moonsetAfterSunset ? 'tone-ok' : 'tone-bad'} /><span>{t.condition2Title}</span></div>
      </div>

      <div className={`uaq-card uaq-verdict ${is29 ? 'is-29' : 'is-30'}`}>
        <p className="uaq-vdesc">{is29 ? t.verdict29Desc : t.verdict30Desc}</p>
        <div className="uaq-next"><span className="uaq-muted">{t.nextMonthLabel} :</span><b className="tone-ok">{h.first} {nextName}</b></div>
        <p className="uaq-muted uaq-small">{h.note}</p>
        <div className="uaq-audit"><span className="uaq-muted">{t.auditOfficialLabel}</span><b className="tone-ok">{t.auditOfficialMatch}</b></div>
        <div className="uaq-audit">
          <span className="uaq-muted">{t.auditApiLabel}</span>
          <b className={`api-${apiState}`}>
            <Icon name={apiState === 'ok' ? 'check-circle' : apiState === 'warn' ? 'alert-circle' : 'cloud-off'} size={13} />{' '}
            {verif?.status === 'verified_match' ? t.auditApiVerified : verif?.status === 'official_offset_applied' ? t.auditApiOffset(verif.offsetFromAstro) : t.auditApiLocal}
          </b>
        </div>
      </div>

      <button type="button" className="uaq-toggle" aria-expanded={tableOpen} onClick={() => setTableOpen((v) => !v)}>
        <Icon name="grid" size={15} /><span>{tableOpen ? t.annualTableHide : t.annualTableToggle}</span><Icon name={tableOpen ? 'chevron-up' : 'chevron-down'} size={16} />
      </button>
      {tableOpen && (
        <div className="uaq-card uaq-tablecard">
          <p className="uaq-muted uaq-small">{t.selectMonthHint}</p>
          <div className="uaq-table" role="table">
            <div className="uaq-tr uaq-th" role="row"><span>{t.tableColMonth}</span><span>{t.tableColDays}</span><span>{t.tableColLag}</span><span>{t.tableColStatus}</span></div>
            {overview.months.map((m) => {
              const lag = m.criterion.lagMinutes;
              return (
                <button type="button" key={m.monthIndex} role="row" className={`uaq-tr${m.monthIndex === month.monthIndex ? ' is-sel' : ''}${m.lifecycleStatus === 'current' ? ' is-cur' : ''}`} onClick={() => pick(m)}>
                  <span className="uaq-td-m"><span className="uaq-muted">{dg(m.monthIndex)}.</span> {monthName(m, locale)}</span>
                  <span>{dg(m.daysInMonth)} {rtl ? 'ي' : 'j'}</span>
                  <span className={lag > 0 ? 'tone-ok' : 'tone-bad'}>{lag > 0 ? '+' : ''}{dg(lag.toFixed(0))}{rtl ? ' د' : 'm'}</span>
                  <span className={`uaq-st st-${m.lifecycleStatus}`}>{statusLabel(m.lifecycleStatus)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button type="button" className="uaq-toggle" aria-expanded={expOpen} onClick={() => setExpOpen((v) => !v)}>
        <Icon name="book" size={16} /><span>{expOpen ? t.toggleCollapse : t.toggleLearnMore}</span><Icon name={expOpen ? 'chevron-up' : 'chevron-down'} size={16} />
      </button>
      {expOpen && (
        <div className="uaq-card uaq-exp">
          <h3>{t.explanationTitle}</h3>
          <p>{t.explanationParagraph1}</p>
          <p>{t.explanationParagraph2}</p>
          <div className="uaq-rules"><p>{t.explanationRule1}</p><p>{t.explanationRule2}</p></div>
          <p>{t.explanationConclusion}</p>
          <div className="uaq-court">
            <div className="uaq-court-h"><Icon name="scale" size={18} /><b>{t.courtClarificationTitle}</b></div>
            <p>{t.courtClarificationP1}</p>
            <p>{t.courtClarificationP2}</p>
            <p>{t.courtClarificationP3}</p>
            <div className="uaq-pillars"><p>{t.courtClarificationPillar1}</p><p>{t.courtClarificationPillar2}</p><p>{t.courtClarificationPillar3}</p></div>
          </div>
        </div>
      )}
    </div>
  );
}
