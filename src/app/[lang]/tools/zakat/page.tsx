import type { Metadata } from 'next';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { ZAKAT_PAGE } from '@/i18n/zakat';
import ZakatTool from '@/components/ZakatTool';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/tools/zakat', ZAKAT_PAGE[l].title);
}

export default async function Page({ params }: PageProps) {
  const l = await resolveLocale(params);
  const c = ZAKAT_PAGE[l];
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <ZakatTool locale={l} />
      </div>
    </section>
  );
}
