import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { REPO_URL } from '@/i18n/config';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import StudiesList from '@/components/StudiesList';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/docs', getDict(l).docs.title);
}

export default async function Docs({ params }: PageProps) {
  const l = await resolveLocale(params);
  const c = getDict(l).docs;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: c.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <section className="section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <h2 style={{ marginTop: 32 }}>{c.faqTitle}</h2>
        {c.faq.map((f) => (
          <details className="rel" key={f.q}>
            <summary>{f.q}</summary>
            <div className="prose"><p>{f.a}</p></div>
          </details>
        ))}
        <StudiesList locale={l} />

        <h2 style={{ marginTop: 40 }}>{c.refsTitle}</h2>
        <div className="grid c3">
          {c.refs.map((r) => (
            <a key={r.path} className="card" href={`${REPO_URL}/blob/main/${r.path}`} rel="noopener" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>{r.t}</h3>
              <p className="muted" style={{ margin: 0 }}>{r.d}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
