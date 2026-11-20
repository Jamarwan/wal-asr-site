import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import Dashboard from '@/components/dashboard/Dashboard';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return pageMeta(await resolveLocale(params), '');
}

export default async function Home({ params }: PageProps) {
  const l = await resolveLocale(params);
  return <Dashboard locale={l} d={getDict(l)} />;
}
