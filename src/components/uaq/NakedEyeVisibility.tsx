'use client';
import { useMemo } from 'react';
import * as Astronomy from 'astronomy-engine';
import type { Locale } from '@/i18n/config';
import { toArabicDigits } from '@/shared/i18n/translations';
import { calculateCrescentVisibility } from '@/shared/crescentVisibility';
import Icon from './Icon';

type YallopZone = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

const L = {
  fr: {
    title: 'Visibilité à l’œil nu', at: 'au meilleur instant', best: 'Instant de meilleure visibilité = coucher du Soleil + 4/9 du décalage des couchers.',
    odeh: 'Odeh', yallop: 'Yallop', zone: 'zone', margin: 'marge V',
    rows: { arcv: 'Écart de hauteur Lune − Soleil', danjon: 'Élongation (limite de Danjon)', width: 'Largeur du croissant', age: 'Âge de la Lune', lag: 'Décalage des couchers' },
    refs: 'Repères usuels (indicatifs) : écart ≥ 8°, élongation ≥ 7°, largeur ≥ 0,5′, âge ≥ 15 h, décalage ≥ 40 min.',
    y: { A: 'visible facilement à l’œil nu', B: 'visible à l’œil nu dans de bonnes conditions', C: 'aide optique utile pour le repérer', D: 'aide optique nécessaire', E: 'visible au télescope seulement', F: 'invisible même au télescope' },
    caveat: 'Calcul géométrique indicatif, sans météo ni transparence à cette date. La déclaration officielle relève des autorités compétentes.',
    min: 'min', h: 'h',
  },
  en: {
    title: 'Naked-eye visibility', at: 'at best time', best: 'Best time = sunset + 4/9 of the sunset–moonset lag.',
    odeh: 'Odeh', yallop: 'Yallop', zone: 'zone', margin: 'V margin',
    rows: { arcv: 'Moon − Sun altitude difference', danjon: 'Elongation (Danjon limit)', width: 'Crescent width', age: 'Moon age', lag: 'Sunset–moonset lag' },
    refs: 'Usual guidelines (indicative): difference ≥ 8°, elongation ≥ 7°, width ≥ 0.5′, age ≥ 15 h, lag ≥ 40 min.',
    y: { A: 'easily visible to the naked eye', B: 'visible to the naked eye in good conditions', C: 'optical aid may be needed to find it', D: 'optical aid needed', E: 'visible with a telescope only', F: 'not visible even with a telescope' },
    caveat: 'Indicative geometric calculation, without weather or transparency for that date. The official declaration rests with the competent authorities.',
    min: 'min', h: 'h',
  },
  ar: {
    title: 'إمكانية الرؤية بالعين المجردة', at: 'في أفضل لحظة', best: 'أفضل لحظة = غروب الشمس + 4/9 من الفارق بين الغروبين.',
    odeh: 'عودة', yallop: 'يالوب', zone: 'النطاق', margin: 'هامش V',
    rows: { arcv: 'فرق الارتفاع بين القمر والشمس', danjon: 'الاستطالة (حد دانجون)', width: 'عرض الهلال', age: 'عمر القمر', lag: 'فارق الغروبين' },
    refs: 'مرجعيات شائعة (إرشادية): الفرق ≥ ٨°، الاستطالة ≥ ٧°، العرض ≥ ٠٫٥′، العمر ≥ ١٥ س، المكث ≥ ٤٠ د.',
    y: { A: 'يُرى بسهولة بالعين المجردة', B: 'يُرى بالعين المجردة في ظروف جيدة', C: 'قد تلزم أداة بصرية لتحديده', D: 'تلزم أداة بصرية', E: 'يُرى بالتلسكوب فقط', F: 'لا يُرى حتى بالتلسكوب' },
    caveat: 'حساب هندسي إرشادي دون طقس أو شفافية في ذلك التاريخ. الإعلان الرسمي من اختصاص الجهات المعنية.',
    min: 'د', h: 'س',
  },
} as const;

function yallopZone(q: number): YallopZone {
  if (q > 0.216) return 'A';
  if (q > -0.014) return 'B';
  if (q > -0.16) return 'C';
  if (q > -0.232) return 'D';
  if (q > -0.293) return 'E';
  return 'F';
}

const clock = (d: Date, rtl: boolean, tz: string) => {
  const s = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: tz }).format(d);
  return rtl ? toArabicDigits(s) : s;
};

/**
 * Probabilité de voir le croissant à l'œil nu le soir du 29ᵉ jour, pour un lieu donné.
 * Réutilise le calcul du calculateur du site (critère d'Odeh, géométrie vue du sol à l'instant de meilleure visibilité)
 * et y ajoute le critère de Yallop et les repères usuels.
 */
export default function NakedEyeVisibility({ locale, date, lat, lon, elevation = 0, tz = 'Asia/Riyadh', embedded = false }: {
  locale: Locale; date: Date; lat: number; lon: number; elevation?: number; tz?: string; embedded?: boolean;
}) {
  const t = L[locale];
  const rtl = locale === 'ar';
  const dg = (v: string | number) => (rtl ? toArabicDigits(v) : String(v));

  const v = useMemo(() => {
    const res = calculateCrescentVisibility(lat, lon, date, locale, undefined, elevation);
    const obs = new Astronomy.Observer(lat, lon, elevation);
    const lag = res.rawLagMinutes;
    const best = lag > 0 && res.moonsetDate
      ? new Date(res.sunsetDate.getTime() + (4 / 9) * (res.moonsetDate.getTime() - res.sunsetDate.getTime()))
      : res.sunsetDate;
    const sEq = Astronomy.Equator(Astronomy.Body.Sun, best, obs, true, true);
    const mEq = Astronomy.Equator(Astronomy.Body.Moon, best, obs, true, true);
    const sAlt = Astronomy.Horizon(best, obs, sEq.ra, sEq.dec, 'normal').altitude;
    const mAlt = Astronomy.Horizon(best, obs, mEq.ra, mEq.dec, 'normal').altitude;
    const arcv = mAlt - sAlt;
    const arcl = res.rawElongation;
    const distKm = mEq.dist * 149597870.7;
    const sdArcmin = (1737.4 / distKm) * (180 / Math.PI) * 60;
    const w = sdArcmin * (1 - Math.cos((arcl * Math.PI) / 180));
    const q = (arcv - (11.8371 - 6.3226 * w + 0.7319 * w * w - 0.1018 * w ** 3)) / 10;
    return { res, best, arcv, arcl, w, q, yz: yallopZone(q) };
  }, [date, lat, lon, elevation, locale]);

  const { res } = v;
  // Pas de nouvelle Lune avant le coucher : Yallop et la largeur n'ont aucun sens.
  const valid = res.ageHours > 0 && res.rawLagMinutes > 0;
  // Verdict : celui du calculateur (critère d'Odeh), même libellé.
  const tone = res.odehZone === 'A' || res.odehZone === 'B' ? (res.odehZone === 'A' ? 'ok' : 'warn') : res.odehZone === 'C' ? 'warn' : 'bad';
  const checks: { label: string; value: string; ok: boolean }[] = [
    { label: t.rows.arcv, value: `${dg(v.arcv.toFixed(1))}°`, ok: v.arcv >= 8 },
    { label: t.rows.danjon, value: `${dg(v.arcl.toFixed(1))}°`, ok: res.danjonPassed },
    { label: t.rows.width, value: valid ? `${dg(v.w.toFixed(2))}′` : '—', ok: valid && v.w >= 0.5 },
    { label: t.rows.age, value: `${dg(res.ageHours.toFixed(1))} ${t.h}`, ok: res.ageHours >= 15 },
    { label: t.rows.lag, value: `${dg(Math.round(res.rawLagMinutes))} ${t.min}`, ok: res.rawLagMinutes >= 40 },
  ];

  return (
    <div className={`${embedded ? 'uaq-eye uaq-eye-embedded' : 'uaq-card uaq-eye'}`}>
      <div className="uaq-eye-head">
        <b>{t.title}</b>
        <span className="uaq-muted uaq-small">{t.at} · <span className="ltr">{clock(v.best, rtl, tz)}</span></span>
      </div>
      <div className={`uaq-eye-verdict is-${tone}`}>
        <Icon name={tone === 'ok' ? 'check-circle' : tone === 'warn' ? 'alert-circle' : 'x-circle'} size={18} />
        <span>{res.criterionText}</span>
      </div>
      <div className="uaq-eye-crit">
        <span><b>{t.odeh}</b> · {t.zone} {res.odehZone}{res.odehV !== null ? ` · ${t.margin} ${dg(res.odehV >= 0 ? '+' : '−')}${dg(Math.abs(res.odehV).toFixed(2))}` : ''}</span>
        {valid && <span><b>{t.yallop}</b> · q = <span className="ltr">{dg(v.q.toFixed(2))}</span> · {t.zone} {v.yz} <span className="uaq-muted">({t.y[v.yz]})</span></span>}
      </div>
      <div className="uaq-eye-grid">
        {checks.map((c) => (
          <div key={c.label} className="uaq-eye-row">
            <Icon name={c.ok ? 'check-circle' : 'x-circle'} size={14} className={c.ok ? 'tone-ok' : 'tone-bad'} />
            <span className="uaq-muted">{c.label}</span>
            <b className="ltr">{c.value}</b>
          </div>
        ))}
      </div>
      <p className="uaq-muted uaq-tiny">{t.refs} {t.best}</p>
      <p className="uaq-muted uaq-tiny">{t.caveat}</p>
    </div>
  );
}
