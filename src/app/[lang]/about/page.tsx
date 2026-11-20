import Link from 'next/link';
import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { APK_URL, REPO_URL } from '@/i18n/config';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import SkyHero from '@/components/SkyHero';
import { Shot, AppGallery, WidgetGallery } from '@/components/Shots';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return pageMeta(await resolveLocale(params), '/about');
}

export default async function About({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  const h = d.home;
  const f = d.features;
  const w = d.widgets;
  const aod = l === 'fr' ? '/shots/aod/aod_1.png' : `/shots/aod/aod_1_${l}.png`;
  return (
    <>
      <SkyHero locale={l}>
        <h1>Wal-Asr</h1>
        <p className="lead">{h.tagline}</p>
        <div className="hero-actions">
          <a className="btn btn-primary" href={APK_URL}>{h.ctaDownload}</a>
          <a className="btn btn-ghost" href="#features">{h.ctaFeatures}</a>
        </div>
        <p className="small" style={{ marginTop: 16, opacity: 0.9 }}>{h.freeNote}</p>
      </SkyHero>

      <section className="section" id="features">
        <div className="wrap">
          <h2>{f.title}</h2>
          <p className="lead">{f.lead}</p>
          <div className="grid c3" style={{ marginTop: 28 }}>
            {f.items.map((x) => (
              <article className="card gold" key={x.t}>
                <h3>{x.t}</h3>
                <p className="muted" style={{ margin: 0 }}>{x.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <h2>{d.features.gallery}</h2>
          <AppGallery locale={l} alt={d.features.gallery} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{w.widgetsTitle}</h2>
          <p className="lead">{w.widgetsText}</p>
          <WidgetGallery locale={l} alt={w.widgetsTitle} />
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid c2" style={{ alignItems: 'center' }}>
          <div>
            <h2>{w.aodTitle}</h2>
            <p className="lead">{w.aodText}</p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <Shot src={aod} alt={w.aodTitle} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap grid c2">
          <div>
            <h2>{h.skyTitle}</h2>
            <p className="lead">{h.skyText}</p>
            <Link className="btn btn-accent" href={`/${l}/sky`}>{h.skyCta}</Link>
          </div>
          <div>
            <h2>{h.toolsTitle}</h2>
            <p className="lead">{h.toolsText}</p>
            <Link className="btn btn-accent" href={`/${l}/tools`}>{d.nav.tools}</Link>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid c2">
          <div>
            <h2>{h.openTitle}</h2>
            <p>{h.openText}</p>
            <a className="btn btn-accent" href={REPO_URL} rel="noopener">{h.openCta}</a>
          </div>
          <div>
            <h2>{h.storesTitle}</h2>
            <p>{h.storesText}</p>
            <Link className="btn btn-ghost" href={`/${l}/download`}>{d.nav.download}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
