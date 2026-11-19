import type { Metadata } from 'next';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { WeatherPanel } from '@/components/WeatherPanel';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  const titles = { fr: 'Météo', en: 'Weather', ar: 'الطقس' };
  const title = titles[l] ?? 'Météo';
  return pageMeta(l, '/weather', title);
}

export default async function WeatherPage({ params }: PageProps) {
  const l = await resolveLocale(params);
  return (
    <section className="section">
      <div className="wrap">
        <WeatherPanel locale={l} />
      </div>
    </section>
  );
}
