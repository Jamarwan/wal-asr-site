import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/privacy', getDict(l).privacy.title);
}

export default async function Privacy({ params }: PageProps) {
  const l = await resolveLocale(params);
  const p = getDict(l).privacy;
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{p.title}</h1>
        <p className="lead">{p.lead}</p>
        <div className="grid" style={{ marginTop: 24 }}>
          {p.blocks.map((b) => (
            <article className="card" key={b.t}>
              <h3>{b.t}</h3>
              <p className="muted" style={{ margin: 0 }}>{b.d}</p>
            </article>
          ))}
        </div>
        <p className="small muted" style={{ marginTop: 24 }}>{p.updated}</p>
      </div>
    </section>
  );
}
