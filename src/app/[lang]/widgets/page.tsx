import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { Shot, WidgetGallery } from '@/components/Shots';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/widgets', getDict(l).widgets.title);
}

export default async function Widgets({ params }: PageProps) {
  const l = await resolveLocale(params);
  const w = getDict(l).widgets;
  const aod = l === 'fr' ? '/shots/aod/aod_1.png' : `/shots/aod/aod_1_${l}.png`;
  return (
    <>
      <section className="section">
        <div className="wrap">
          <h1>{w.title}</h1>
          <p className="lead">{w.lead}</p>
        </div>
      </section>
      <section className="section alt">
        <div className="wrap">
          <h2>{w.widgetsTitle}</h2>
          <p className="lead">{w.widgetsText}</p>
          <WidgetGallery locale={l} alt={w.widgetsTitle} />
        </div>
      </section>
      <section className="section">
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
    </>
  );
}
