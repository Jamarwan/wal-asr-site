'use client';
// Calculateur de Zakat al-Maal : reprise de ZakatModal de l'application, avec le même code de calcul
// (src/shared/zakat/*, copié par scripts/sync.mjs) et les mêmes cours (or, argent, devises).
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { ZAKAT_CURRENCIES, type ZakatCurrency, type ZakatInputs, type ZakatNisabStandard } from '@/shared/zakat/types';
import { calculateZakat, formatCurrencyAmount } from '@/shared/zakat/zakatCalculator';
import { fetchLiveZakatRates, getCurrentRatesState, subscribeZakatRates } from '@/shared/zakat/zakatRatesService';
import { parseZakatAmount } from '@/shared/zakat/parseZakatAmount';
import { toArabicDigits } from '@/shared/i18n/translations';
import { currencyForCountry, guessCountryOnDevice } from '@/lib/zakatCurrency';
import './zakat.css';

const VERSE = {
  ar: 'وَأَقِيمُوا۟ ٱلصَّلَوٰةَ وَءَاتُوا۟ ٱلزَّكَوٰةَ وَٱرْكَعُوا۟ مَعَ ٱلرَّٰكِعِينَ',
  fr: "Et accomplissez la Salat, et acquittez la Zakat, et inclinez-vous avec ceux qui s'inclinent.",
  en: 'And establish prayer and give zakah and bow with those who bow [in worship and obedience].',
};

export default function ZakatTool({ locale }: { locale: Locale }) {
  const lang = locale as 'fr' | 'en' | 'ar';
  const ar = lang === 'ar';
  const tr = (fr: string, en: string, a: string) => (ar ? a : lang === 'en' ? en : fr);

  const [rates, setRates] = useState(getCurrentRatesState());
  const [currency, setCurrency] = useState<ZakatCurrency>('EUR');
  const [nisab, setNisab] = useState<ZakatNisabStandard>('gold');
  const [hawl, setHawl] = useState(false);
  const [custom, setCustom] = useState(false);
  const [customGold, setCustomGold] = useState('');
  const [customSilver, setCustomSilver] = useState('');
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setV((x) => ({ ...x, [k]: e.target.value }));

  useEffect(() => subscribeZakatRates(setRates), []);
  useEffect(() => { void fetchLiveZakatRates(); }, []);
  // Devise par défaut selon le lieu du visiteur (pays vu par le serveur, sinon langue ou fuseau de l'appareil),
  // sauf si le visiteur a déjà choisi sa devise.
  const pickedRef = useRef(false);
  useEffect(() => {
    let off = false;
    (async () => {
      let country: string | null = null;
      try { country = ((await (await fetch('/api/geo')).json()) as { country: string | null }).country; } catch { /* hors ligne */ }
      const cur = currencyForCountry(country) ?? currencyForCountry(guessCountryOnDevice());
      if (cur && !off) setCurrency((c) => (pickedRef.current ? c : cur));
    })();
    return () => { off = true; };
  }, []);

  const cfg = ZAKAT_CURRENCIES.find((c) => c.code === currency) ?? ZAKAT_CURRENCIES[0];
  const sym = ar ? cfg.symbolAr || cfg.symbol : cfg.symbol;
  const money = (n: number, dec = cfg.decimals) => `${formatCurrencyAmount(n, currency, dec, ar)} ${sym}`;
  const dig = (n: number | string) => (ar ? toArabicDigits(n) : String(n));

  const result = useMemo(() => {
    const keys = ['g24', 'g22', 'g21', 'g18', 'silver', 'cash', 'savings', 'receivable', 'inventory', 'investments', 'payable'] as const;
    const a = Object.fromEntries(keys.map((k) => [k, parseZakatAmount(v[k] ?? '', lang)])) as Record<(typeof keys)[number], number | null>;
    const cg = custom && customGold.trim() ? parseZakatAmount(customGold, lang) : undefined;
    const cs = custom && customSilver.trim() ? parseZakatAmount(customSilver, lang) : undefined;
    const okManual = (cg === undefined || (cg !== null && cg > 0)) && (cs === undefined || (cs !== null && cs > 0));
    const inputs: ZakatInputs = {
      currency,
      nisabStandard: nisab,
      isHawlComplete: hawl,
      hasValidInputs: Object.values(a).every((x) => x !== null) && okManual,
      customGoldPricePerGram24k: cg ?? undefined,
      customSilverPricePerGram: cs ?? undefined,
      gold24kGrams: a.g24 ?? 0, gold22kGrams: a.g22 ?? 0, gold21kGrams: a.g21 ?? 0, gold18kGrams: a.g18 ?? 0,
      silverGrams: a.silver ?? 0,
      cashInHand: a.cash ?? 0, bankSavings: a.savings ?? 0, recoverableDebts: a.receivable ?? 0,
      businessInventory: a.inventory ?? 0, investments: a.investments ?? 0, immediateDebts: a.payable ?? 0,
    };
    return calculateZakat(inputs);
  }, [v, currency, nisab, hawl, custom, customGold, customSilver, lang, rates]); // eslint-disable-line react-hooks/exhaustive-deps

  const unit = ar ? 'غ' : 'g';
  const field = (k: string, label: string, suffix: string) => (
    <label className="zk-row" key={k}>
      <span className="zk-label">{label}</span>
      <span className="zk-input">
        <input inputMode="decimal" autoComplete="off" placeholder={ar ? '٠' : '0'} value={v[k] ?? ''} onChange={set(k)} />
        <em>{suffix}</em>
      </span>
    </label>
  );

  const status = !result.hasValidInputs ? tr('Saisie à vérifier', 'Check amounts', 'مبالغ غير صالحة')
    : !result.hasValidMetalRates ? tr('Cours requis', 'Rates needed', 'السعر مطلوب')
    : result.isEligibleForZakat ? tr('Hawl accompli', 'Hawl complete', 'اكتمل الحول')
    : result.isNisabReached ? tr('Hawl requis', 'Hawl required', 'الحول مطلوب')
    : tr('Sous le Nissâb', 'Below Nisab', 'دون النصاب');
  const statusClass = !result.hasValidInputs || !result.hasValidMetalRates ? 'warn' : result.isEligibleForZakat ? 'ok' : 'info';
  const nisabLabel = nisab === 'gold' ? tr('Or 85g', 'Gold 85g', 'الذهب (٨٥غ)') : tr('Argent 595g', 'Silver 595g', 'الفضة (٥٩٥غ)');
  const zakatDue = result.hasValidInputs && result.hasValidMetalRates ? money(result.zakatDue) : '—';
  const net = result.hasValidInputs ? money(result.netZakatableWealth) : '—';
  const nisabAmount = result.hasValidMetalRates ? money(result.nisabThreshold) : '—';

  const summary = () =>
    ar
      ? `📊 حساب زكاة المال (وَالْعَصْرِ)\n\n• العملة: ${cfg.nameAr}\n• النصاب (${nisabLabel}): ${nisabAmount}\n• الوعاء الزكوي: ${net}\n• الحول مكتمل: ${result.isHawlComplete ? 'نعم' : 'لا'}\n• الزكاة الواجبة (٢٫٥٪): ${zakatDue}`
      : lang === 'en'
      ? `📊 Zakat al-Maal summary (Wal-Asr)\n\n• Currency: ${cfg.nameEn}\n• Nisab (${nisabLabel}): ${nisabAmount}\n• Net zakatable wealth: ${net}\n• Hawl completed: ${result.isHawlComplete ? 'Yes' : 'No'}\n• Zakat due (2.5%): ${zakatDue}`
      : `📊 Bilan de Zakat al-Maal (Wal-Asr)\n\n• Devise : ${cfg.nameFr}\n• Nissâb (${nisabLabel}) : ${nisabAmount}\n• Patrimoine net zakatable : ${net}\n• Hawl accompli : ${result.isHawlComplete ? 'Oui' : 'Non'}\n• Zakat à acquitter (2,5%) : ${zakatDue}`;

  const share = async () => {
    const text = summary();
    try {
      if (typeof navigator !== 'undefined' && navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      setMsg(tr('Récapitulatif copié.', 'Summary copied.', 'تم نسخ الملخص.'));
      setTimeout(() => setMsg(''), 3000);
    } catch { /* partage annulé */ }
  };
  const reset = () => { setV({}); setCustomGold(''); setCustomSilver(''); setCustom(false); setHawl(false); };

  const live = rates.isLive ? 'live' : rates.lastUpdatedTimestamp ? 'cache' : 'none';
  const liveText = live === 'live' ? tr('Derniers cours métaux et devises', 'Latest metal & currency rates', 'أحدث أسعار المعادن والعملات')
    : live === 'cache' ? tr('Derniers cours disponibles', 'Last available spot rates', 'آخر أسعار متاحة')
    : tr('Cours indisponibles', 'Spot rates unavailable', 'الأسعار غير متوفرة');
  const stamp = rates.lastUpdatedTimestamp
    ? new Intl.DateTimeFormat(ar ? 'ar-u-nu-arab' : lang, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(rates.lastUpdatedTimestamp))
    : '';
  const noRates = !(result.hasValidGoldPrice && result.hasValidSilverPrice) && !custom;

  return (
    <div className="zk">
      <section className="card gold zk-card">
        <div className="zk-head">
          <strong>{tr('CALCULATEUR DE ZAKAT AL-MAAL', 'ZAKAT AL-MAAL CALCULATOR', 'حاسبة زكاة المال')}</strong>
          <span className="muted small">{tr('Conforme au Fiqh · Taux légal de 2,5 % (1/40ᵉ)', 'Sharia compliant · Canonical rate 2.5% (1/40th)', 'وفق الشريعة الإسلامية · معدل ٢٫٥٪ (١/٤٠)')}</span>
        </div>

        <div className="zk-live">
          <span className={`zk-dot ${live}`} aria-hidden />
          <span className={`zk-live-text ${live}`}>{liveText}</span>
          {stamp && <span className="muted small">{stamp}</span>}
          <button type="button" className="zk-btn" onClick={() => void fetchLiveZakatRates()} disabled={rates.isLoading} aria-label={tr('Actualiser', 'Refresh', 'تحديث')}>
            {rates.isLoading ? '…' : '⟳'}
          </button>
        </div>

        {noRates && (
          <div className="zk-notice" role="note">
            <strong>{tr('Avertissement : exactitude sacrée de la Zakat', 'Notice: sacred precision of Zakat', 'تنبيه شرعي بشأن أسعار الذهب والفضة')}</strong>
            <p>{tr(
              'Aucun cours approximatif n’est inventé par défaut. Actualisez les cours, ou cochez « Ajuster les cours manuellement » pour saisir le cours local exact de votre orfèvre.',
              'No approximate rate is guessed by default. Refresh the rates, or tick “Adjust metal prices manually” to enter your local jeweller’s exact price.',
              'لا يضع الموقع أي أسعار تقديرية جزافية. حدّث الأسعار، أو فعّل «تعديل الأسعار يدوياً» لإدخال سعر السوق المحلي بدقة.',
            )}</p>
          </div>
        )}
        {rates.errorMessage && (
          <p className="zk-warn small">{rates.lastUpdatedTimestamp
            ? tr('Actualisation impossible ; affichage des derniers cours disponibles.', 'Refresh failed; showing the previous available rates.', 'تعذّر التحديث؛ يتم عرض آخر الأسعار المتاحة.')
            : tr('Impossible d’actualiser les cours des métaux et des devises.', 'Unable to refresh metal and currency rates.', 'تعذّر تحديث أسعار المعادن والعملات.')}</p>
        )}

        <label className="zk-field">
          <span className="zk-sub">{tr('Devise de calcul :', 'Calculation currency:', 'اختر عملة الحساب:')}</span>
          <select value={currency} onChange={(e) => { pickedRef.current = true; setCurrency(e.target.value as ZakatCurrency); }}>
            {ZAKAT_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{ar ? c.nameAr : lang === 'en' ? c.nameEn : c.nameFr}</option>
            ))}
          </select>
        </label>

        <span className="zk-sub">{tr('Seuil du Nissâb de référence :', 'Reference Nisab threshold:', 'معيار النصاب الشرعي:')}</span>
        <div className="zk-two" role="radiogroup">
          {([
            ['gold', tr('Nissâb Or (85g)', 'Gold Nisab (85g)', 'نصاب الذهب (٨٥غ)'), tr('Recommandé pour l’argent & l’épargne', 'Recommended for cash & savings', 'الأرجح للمعاملات المالية الحديثة')],
            ['silver', tr('Nissâb Argent (595g)', 'Silver Nisab (595g)', 'نصاب الفضة (٥٩٥غ)'), tr('Plus favorable aux démunis', 'More beneficial to the needy', 'الأنفع للفقراء والمحتاجين')],
          ] as const).map(([k, t, d]) => (
            <button key={k} type="button" role="radio" aria-checked={nisab === k} className={`zk-opt${nisab === k ? ' on' : ''}`} onClick={() => setNisab(k)}>
              <b>{t}</b><span>{d}</span>
            </button>
          ))}
        </div>

        <div className="zk-prices">
          <div><span className="muted small">{tr('Or 24K / gramme', '24K Gold / gram', 'سعر غرام الذهب ٢٤ق')}</span><strong>{result.hasValidGoldPrice ? money(result.goldPricePerGram24k, 2) : tr('Indisponible', 'Unavailable', 'غير متوفر')}</strong></div>
          <div><span className="muted small">{tr('Argent / gramme', 'Silver / gram', 'سعر غرام الفضة')}</span><strong>{result.hasValidSilverPrice ? money(result.silverPricePerGram, 2) : tr('Indisponible', 'Unavailable', 'غير متوفر')}</strong></div>
        </div>

        <label className="zk-check">
          <input type="checkbox" checked={custom} onChange={(e) => setCustom(e.target.checked)} />
          <span>{tr('Ajuster les cours manuellement', 'Adjust metal prices manually', 'تعديل أسعار الذهب والفضة يدوياً')}</span>
        </label>
        {custom && (
          <div className="zk-manual">
            <label className="zk-row"><span className="zk-label">{tr('Prix Or 24K / g :', '24K Gold price / g :', 'سعر الذهب ٢٤ق / غ :')}</span>
              <span className="zk-input"><input inputMode="decimal" value={customGold} onChange={(e) => setCustomGold(e.target.value)} placeholder={tr('ex : 95', 'e.g. 95', 'مثال: ٩٥')} /><em>{sym}</em></span></label>
            <label className="zk-row"><span className="zk-label">{tr('Prix Argent / g :', 'Silver price / g :', 'سعر الفضة / غ :')}</span>
              <span className="zk-input"><input inputMode="decimal" value={customSilver} onChange={(e) => setCustomSilver(e.target.value)} placeholder={tr('ex : 1,2', 'e.g. 1.2', 'مثال: ١٫٢')} /><em>{sym}</em></span></label>
          </div>
        )}
      </section>

      <section className="card gold zk-card">
        <h2 className="zk-h">{tr('1. Or & Métaux Précieux (en grammes)', '1. Gold & Precious Metals (in grams)', '١. الذهب والمعادن الثمينة (بالغرام)')}</h2>
        {field('g24', tr('Or 24 carats (100 % pur) :', '24K gold (100% pure) :', 'ذهب عيار ٢٤ (خالص ١٠٠٪) :'), unit)}
        {field('g22', tr('Or 22 carats (91,7 %) :', '22K gold (91.7%) :', 'ذهب عيار ٢٢ (٩١٫٧٪) :'), unit)}
        {field('g21', tr('Or 21 carats (87,5 %) :', '21K gold (87.5%) :', 'ذهب عيار ٢١ (٨٧٫٥٪) :'), unit)}
        {field('g18', tr('Or 18 carats (75,0 %) :', '18K gold (75.0%) :', 'ذهب عيار ١٨ (٧٥٫٠٪) :'), unit)}
        {field('silver', tr('Argent métal (lingots ou bijoux) :', 'Pure silver (bars or jewelry) :', 'الفضة الخالصة (سبائك أو حلي) :'), unit)}
        {result.totalGoldPureEquivalentGrams > 0 && (
          <p className="zk-eq"><span className="muted">{tr('Équivalent or pur (24K) :', '24K pure gold equivalent :', 'الوزن المعادل من الذهب الصافي (٢٤ق):')}</span> <strong>{dig(result.totalGoldPureEquivalentGrams)} {unit} ({money(result.goldValue, 2)})</strong></p>
        )}
      </section>

      <section className="card gold zk-card">
        <h2 className="zk-h">{tr('2. Liquidités & Épargne', '2. Cash & Savings', '٢. الأموال النقدية والمدخرات')}</h2>
        {field('cash', tr('Espèces disponibles en main :', 'Cash in hand :', 'النقود السائلة المتوفرة (كاش) :'), sym)}
        {field('savings', tr('Comptes bancaires & livrets d’épargne :', 'Bank accounts & savings :', 'الحسابات البنكية وحسابات التوفير :'), sym)}
        {field('receivable', tr('Créances certaines récupérables :', 'Recoverable debts (owed to you) :', 'الديون المرجوة التحصيل (لك في ذمة غيرك) :'), sym)}
      </section>

      <section className="card gold zk-card">
        <h2 className="zk-h">{tr('3. Biens Commerciaux & Investissements', '3. Trade Assets & Investments', '٣. عروض التجارة والاستثمارات')}</h2>
        {field('inventory', tr('Stock commercial destiné à la vente :', 'Trade inventory for sale :', 'عروض التجارة (البضائع المعدة للبيع) :'), sym)}
        {field('investments', tr('Actions, cryptos & placements boursiers :', 'Stocks, cryptos & investments :', 'الأسهم، العملات المشفرة، الصناديق الاستثمارية :'), sym)}
      </section>

      <section className="card gold zk-card">
        <h2 className="zk-h">{tr('4. Dettes Immédiates (Déductibles)', '4. Immediate Debts (Deductible)', '٤. الديون العاجلة (تُخصم من الوعاء)')}</h2>
        {field('payable', tr('Factures échues & dettes court terme :', 'Due debts & unpaid bills :', 'الديون المستحقة حالاً / فواتير متأخرة :'), sym)}
      </section>

      <section className="card gold zk-card zk-result" aria-live="polite">
        <div className="zk-res-top">
          <div>
            <h2 className="zk-h" style={{ margin: 0 }}>{tr('Bilan Officiel de Zakat', 'Official Zakat Assessment', 'ملخص زكاة المال')}</h2>
            <span className="muted small">{!result.hasValidInputs ? tr('Vérifiez les montants saisis', 'Review entered amounts', 'تحقق من المبالغ المدخلة')
              : !result.hasValidMetalRates ? tr('Nissâb : en attente du cours', 'Nisab: awaiting spot rates', 'النصاب: في انتظار تحديد السعر')
              : `${tr('Nissâb', 'Nisab', 'النصاب')} : ${nisabAmount}`}</span>
          </div>
          <span className={`zk-badge ${statusClass}`}>{status}</span>
        </div>
        <p className="zk-line"><span>{tr('Patrimoine net zakatable :', 'Net zakatable wealth :', 'صافي الوعاء الزكوي الخاضع للزكاة:')}</span> <strong>{net}</strong></p>
        <label className="zk-check">
          <input type="checkbox" checked={hawl} onChange={(e) => setHawl(e.target.checked)} />
          <span>{tr('Je confirme la détention du nisâb pendant une année lunaire complète', 'I confirm the nisab was held for one full lunar year', 'أؤكد مرور حول قمري كامل على بلوغ النصاب')}</span>
        </label>
        <div className="zk-due">
          <span>{tr('Zakat al-Maal à acquitter (2,5 %) :', 'Total Zakat due (2.5%) :', 'مقدار الزكاة الواجب إخراجها (٢٫٥٪) :')}</span>
          <strong className="zk-due-amount">{zakatDue}</strong>
          {!result.hasValidInputs && <p className="zk-warn small">{tr('Un ou plusieurs montants sont invalides. Corrigez les saisies avant de vous fier au calcul.', 'One or more amounts are invalid. Correct the entries before relying on this calculation.', 'أحد المبالغ غير صالح. صحّح الإدخال قبل اعتماد الحساب.')}</p>}
          <p className="muted small">{!result.hasValidMetalRates
            ? tr('⚠️ Le calcul exact requiert les cours en direct ou votre saisie manuelle.', '⚠️ Exact calculation requires valid rates or your manual input.', '⚠️ لا يمكن احتساب الزكاة دون تحديد سعر الذهب أو الفضة بدقة.')
            : tr('La Zakat n’est due que si le nisâb est atteint et que le hawl (année lunaire complète) est accompli.', 'Zakat is due only when both the nisab and a complete lunar year (Hawl) are fulfilled.', 'لا تجب الزكاة إلا باجتماع بلوغ النصاب واكتمال الحول القمري.')}</p>
        </div>
        <div className="zk-actions">
          <button type="button" className="btn btn-primary" onClick={share}>{tr('Partager le récapitulatif', 'Share summary', 'مشاركة التقرير')}</button>
          <button type="button" className="btn btn-ghost" onClick={reset}>{tr('Effacer', 'Clear all', 'مسح الكل')}</button>
          {msg && <span className="small muted" role="status">{msg}</span>}
        </div>
      </section>

      <section className="card gold zk-card zk-verse">
        <p className="zk-ar" lang="ar" dir="rtl">﴿ {VERSE.ar} ﴾</p>
        {!ar && <p className="muted">« {lang === 'en' ? VERSE.en : VERSE.fr} »</p>}
        <p className="small"><strong>{tr('Sourate Al-Baqarah', 'Surah Al-Baqarah', 'سورة البقرة')}</strong> · {dig('2:43')}</p>
      </section>

      <p className="small muted">{tr('Ce calculateur est fourni à titre indicatif. Pour la pratique religieuse, référez-vous aussi à une personne de savoir ou à votre autorité locale. Cours : gold-api.com et open.er-api.com.', 'This calculator is indicative. For religious practice, also consult a scholar or your local authority. Rates: gold-api.com and open.er-api.com.', 'هذه الحاسبة للاسترشاد. في الممارسة الشرعية ارجع أيضاً إلى أهل العلم أو إلى المرجعية المحلية. الأسعار: gold-api.com وopen.er-api.com.')}</p>
    </div>
  );
}
