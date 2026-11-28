import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import ToolsIndex from '@/components/ToolsIndex';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/tools', getDict(l).tools.title);
}

export default async function Page({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  return (
    <section className="section">
      <div className="wrap">
        <h1>{d.tools.title}</h1>
        <p className="lead">{d.tools.lead}</p>
        <ToolsIndex locale={l} d={d} />
      </div>
    </section>
  );
}
