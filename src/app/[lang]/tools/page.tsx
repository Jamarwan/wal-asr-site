import type { Metadata } from 'next';
import Link from 'next/link';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/tools', getDict(l).tools.title);
}

export default async function Tools({ params }: PageProps) {
  const l = await resolveLocale(params);
  const t = getDict(l).tools;
  const cards = [
    { href: 'prayer-times', ...t.prayer },
    { href: 'crescent', ...t.crescent },
    { href: 'hijri', ...t.hijri },
  ];
  return (
    <section className="section">
      <div className="wrap">
        <h1>{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <div className="grid c3" style={{ marginTop: 24 }}>
          {cards.map((c) => (
            <Link key={c.href} href={`/${l}/tools/${c.href}`} className="card gold" style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3>{c.t}</h3>
              <p className="muted">{c.d}</p>
              <span className="btn btn-accent">{t.open}</span>
            </Link>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 24 }}>{t.disclaimer}</p>
      </div>
    </section>
  );
}
