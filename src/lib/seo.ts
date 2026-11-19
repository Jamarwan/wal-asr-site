import type { Metadata } from 'next';
import { LOCALES, SITE_URL, type Locale } from '@/i18n/config';
import { getDict } from '@/i18n';

export function pageMeta(locale: Locale, path: string, title?: string, description?: string): Metadata {
  const d = getDict(locale);
  const full = title ? `${title} · ${d.meta.siteName}` : d.meta.title;
  const desc = description ?? d.meta.description;
  const url = `${SITE_URL}/${locale}${path}`;
  return {
    title: full,
    description: desc,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, `${SITE_URL}/${l}${path}`]), ['x-default', `${SITE_URL}/fr${path}`]]),
    },
    openGraph: { title: full, description: desc, url, siteName: d.meta.siteName, locale, type: 'website', images: [{ url: '/brand/01_walasr.png' }] },
    twitter: { card: 'summary', title: full, description: desc },
  };
}
