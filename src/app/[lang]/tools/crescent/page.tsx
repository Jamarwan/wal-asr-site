import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import CrescentTool from '@/components/CrescentTool';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/tools/crescent', getDict(l).crescent.title);
}

export default async function Page({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{d.crescent.title}</h1>
        <p className="lead">{d.crescent.lead}</p>
        <CrescentTool locale={l} d={d} />
      </div>
    </section>
  );
}
