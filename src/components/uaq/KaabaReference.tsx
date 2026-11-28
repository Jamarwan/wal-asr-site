import type { Locale } from '@/i18n/config';
import { KAABA_REF_TXT } from '@/i18n/kaabaRef';
import Icon from './Icon';

/** Panneau « La Ste Kaaba · point de référence du calendrier universel » (même contenu que l'application). */
export default function KaabaReference({ locale }: { locale: Locale }) {
  const t = KAABA_REF_TXT[locale];
  return (
    <section className="uaq-card uaq-kref" dir={locale === 'ar' ? 'rtl' : undefined}>
      <h3 className="uaq-kref-head">{t.head}</h3>
      <p className="uaq-kref-lead">{t.lead}</p>
      <p className="uaq-kref-sub">{t.sub}</p>
      {t.sections.map((s) => (
        <div key={s.title} className="uaq-kref-sec">
          <div className="uaq-kref-title"><span className="uaq-kref-ico"><Icon name={s.icon} size={18} /></span><h4>{s.title}</h4></div>
          {s.verses.map((v) => (
            <blockquote key={v.ref} className="uaq-kref-verse">
              <p className="uaq-kref-ar" dir="rtl" lang="ar">{v.ar}</p>
              {v.tr && <p className="uaq-kref-tr">{v.tr}</p>}
              <p className="uaq-kref-ref">{v.ref}</p>
            </blockquote>
          ))}
          {s.lead && <p className="uaq-kref-leadin">{s.lead}</p>}
          <ul>{s.bullets.map(([b, x]) => <li key={b}><b>{b}</b>{x}</li>)}</ul>
        </div>
      ))}
      <div className="uaq-kref-sum">
        <h4><Icon name="sparkles" size={14} />{t.summary.title}</h4>
        <p className="uaq-kref-leadin">{t.summary.lead}</p>
        <ul>{t.summary.items.map(([b, x]) => <li key={b}><b>{b}</b>{x}</li>)}</ul>
      </div>
    </section>
  );
}
