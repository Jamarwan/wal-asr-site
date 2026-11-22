// Études doctrinales & documentation (reprise de ReligiousStudiesCard de l'application).
// Les PDF sont servis depuis /docs/studies/<id>.<langue>.pdf, dans la langue du site (fr / en / ar).
import type { Locale } from '@/i18n/config';

const STUDIES = [
  {
    id: 'certitude-asr',
    fr: { t: "La Détermination du Début Véritable de l'Asr", d: "Hadîth de Gabriel, règle gnomonique de l'ombre relative et rectifications doctrinales (Mithl vs Mithlayn, Isfirâr)." },
    en: { t: 'Determination of the True Beginning of Asr Prayer', d: 'Hadith of Gabriel, gnomonic shadow ratio rule and authoritative doctrinal reconciliations (Mithl vs Mithlayn, Isfirar).' },
    ar: { t: 'تحديد البداية الحقيقية لوقت صلاة العصر', d: 'حديث جبريل، القاعدة المزولية للظل النسبي والتصحيحات الفقهية المعتمدة (المثل، المثلين، والاصفرار).' },
  },
  {
    id: 'prosternation-asal',
    fr: { t: "La Prosternation des Ombres à l'Après-Midi (Al-Âsâl)", d: "Sourate Ar-Ra'd (13:15), analyse étymologique d'Al-Âsâl et la toile temporelle de l'Asr dans le Saint Coran." },
    en: { t: 'The Prostration of Shadows in the Afternoon (Al-Âsâl)', d: "Surah Ar-Ra'd (13:15), lexicographical analysis of Al-Âsâl and the cosmic temporal fabric of Asr in the Holy Quran." },
    ar: { t: 'سجود الظلال في الآصال (سورة الرعد 13:15)', d: 'سورة الرعد (13:15)، التحقيق اللغوي للآصال وشبكة أوقات العصر الكونية في القرآن الكريم.' },
  },
  {
    id: 'temps-maximums',
    fr: { t: 'Guide Jurisprudentiel des Temps Limites des Prières', d: "Temps d'élection (Ikhtiyâr), de nécessité (Idṭirâr), calcul astronomique du milieu de la nuit (Niṣf al-Layl) et règles de clôture." },
    en: { t: 'Jurisprudential Guide to Prayer Time Limits & Endings', d: 'Preferential times (Ikhtiyar), necessity (Idtirar), astronomical midnight (Nisf al-Layl) and prayer closing rulings.' },
    ar: { t: 'دليل الأوقات القصوى والنهائية للصلوات', d: 'أوقات الاختيار، أوقات الاضطرار، الحساب الفلكي الدقيق لمنتصف الليل والثلث الأخير وضوابط القضاء.' },
  },
] as const;

const TXT = {
  fr: { title: 'Études & Documentation', head: 'ÉTUDES DOCTRINALES & RECHERCHES GNOMONIQUES', intro: 'Documents scientifiques et liturgiques détaillant les fondements scripturaires et gnomoniques de Wal-Asr, à consulter ou télécharger en PDF.', view: 'Consulter le PDF', dl: 'Télécharger', lang: 'Document en français' },
  en: { title: 'Studies & Documentation', head: 'DOCTRINAL STUDIES & GNOMONIC RESEARCH', intro: 'Scientific and liturgical research papers detailing the scriptural and gnomonic foundations of Wal-Asr, available to read or download as PDF.', view: 'View PDF', dl: 'Download', lang: 'Document in English' },
  ar: { title: 'الدراسات والتوثيق', head: 'دراسات فقهية وأبحاث مزولية', intro: 'وثائق علمية وشرعية تفصّل الأسس الشرعية والمزولية لتطبيق ولي العصر، للاطلاع أو التنزيل بصيغة PDF.', view: 'عرض PDF', dl: 'تنزيل', lang: 'الوثيقة بالعربية' },
} as const;

export default function StudiesList({ locale }: { locale: Locale }) {
  const l = (locale === 'ar' || locale === 'en' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const c = TXT[l];
  return (
    <>
      <h2 style={{ marginTop: 40 }}>{c.title}</h2>
      <p className="muted" style={{ letterSpacing: '.06em', fontSize: '.8rem', fontWeight: 700, margin: '4px 0' }}>{c.head}</p>
      <p className="lead">{c.intro}</p>
      <div className="grid c3">
        {STUDIES.map((s, i) => {
          const href = `/docs/studies/${s.id}.${l}.pdf`;
          return (
            <article key={s.id} className="card">
              <span className="small muted" style={{ fontWeight: 700 }}>{String(i + 1).padStart(2, '0')}</span>
              <h3>{s[l].t}</h3>
              <p className="muted" style={{ margin: '0 0 14px' }}>{s[l].d}</p>
              <p style={{ margin: 0, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <a href={href} target="_blank" rel="noopener" hrefLang={l}>{c.view}</a>
                <a href={href} download hrefLang={l}>{c.dl}</a>
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
