import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { WeatherPanel } from '@/components/WeatherPanel';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  const d = getDict(l);
  return pageMeta(l, '/weather', d.weather.title);
}

export default async function WeatherPage({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l);
  const w = d.weather;

  return (
    <>
      {/* ── Hero titre — même style que /sky ── */}
      <section className="sky-hero-section">
        <div className="wrap">
          <div className="hero-intro">
            <h1>{w.title}</h1>
            <p className="lead">{w.lead}</p>
          </div>
        </div>
      </section>

      {/* ── Panneau météo ── */}
      <section className="section">
        <div className="wrap">
          <WeatherPanel locale={l} />
        </div>
      </section>
    </>
  );
}
