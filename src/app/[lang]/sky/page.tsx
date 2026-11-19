import type { Metadata } from 'next';
import Link from 'next/link';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import SkyHero from '@/components/SkyHero';
import SkyTimesPanel from '@/components/SkyTimesPanel';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/sky', getDict(l).sky.title);
}

export default async function Sky({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  const s = d.sky;
  return (
    <>
      <SkyHero locale={l}>
        <h1>{s.title}</h1>
        <p className="lead">{s.lead}</p>
      </SkyHero>
      <section className="section">
        <div className="wrap">
          <SkyTimesPanel locale={l} />
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid c2">
          {s.blocks.map((b) => (
            <article className="card gold" key={b.t}>
              <h3>{b.t}</h3>
              <p className="muted" style={{ margin: 0 }}>{b.d}</p>
            </article>
          ))}
        </div>
        <div className="wrap" style={{ marginTop: 28 }}>
          <Link className="btn btn-accent" href={`/${l}/tools/crescent`}>{d.tools.crescent.t}</Link>
        </div>
      </section>
    </>
  );
}
