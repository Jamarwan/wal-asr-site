import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import HijriTool from '@/components/HijriTool';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/tools/hijri', getDict(l).hijri.title);
}

export default async function Page({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{d.hijri.title}</h1>
        <p className="lead">{d.hijri.lead}</p>
        <HijriTool locale={l} d={d} />
      </div>
    </section>
  );
}
