import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { AppGallery } from '@/components/Shots';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/features', getDict(l).features.title);
}

export default async function Features({ params }: PageProps) {
  const l = await resolveLocale(params);
  const f = getDict(l).features;
  return (
    <>
      <section className="section">
        <div className="wrap">
          <h1>{f.title}</h1>
          <p className="lead">{f.lead}</p>
          <div className="grid c3" style={{ marginTop: 28 }}>
            {f.items.map((x) => (
              <article className="card" key={x.t}>
                <h3>{x.t}</h3>
                <p className="muted" style={{ margin: 0 }}>{x.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <h2>{f.gallery}</h2>
          <AppGallery locale={l} alt={f.gallery} />
        </div>
      </section>
    </>
  );
}
