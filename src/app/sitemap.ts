import type { MetadataRoute } from 'next';
import { LOCALES, SITE_URL } from '@/i18n/config';

const PATHS = ['', '/about', '/download', '/sky', '/weather', '/widgets', '/tools', '/tools/prayer-times', '/tools/crescent', '/tools/hijri', '/changelog', '/docs', '/community', '/privacy'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.flatMap((p) =>
    LOCALES.map((l) => ({
      url: `${SITE_URL}/${l}${p}`,
      changeFrequency: p === '/changelog' ? ('weekly' as const) : ('monthly' as const),
      priority: p === '' ? 1 : 0.6,
      alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${p}`])) },
    })),
  );
}
