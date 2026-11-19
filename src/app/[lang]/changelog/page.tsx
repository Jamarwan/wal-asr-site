import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { RELEASES_URL } from '@/i18n/config';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { LOCAL_RELEASES, noteTitle, renderMarkdown } from '@/lib/releases';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/changelog', getDict(l).changelog.title);
}

export default async function Changelog({ params }: PageProps) {
  const l = await resolveLocale(params);
  const c = getDict(l).changelog;
  const recent = LOCAL_RELEASES.slice(0, 5);
  const older = LOCAL_RELEASES.slice(5);
  const Item = ({ r, open }: { r: (typeof LOCAL_RELEASES)[number]; open?: boolean }) => (
    <details className="rel" open={open}>
      <summary>
        <span className="ltr">v{r.version}</span>
        <span className="muted" style={{ fontWeight: 400 }}>{noteTitle(r.body).replace(/^Wal-Asr v[\d.]+\s*[·-]\s*/, '')}</span>
      </summary>
      <div className="prose" lang="fr" dangerouslySetInnerHTML={{ __html: renderMarkdown(r.body.replace(/^#\s.*\n/, '')) }} />
      <p className="small" style={{ padding: '0 20px 16px' }}>
        <a href={`${RELEASES_URL}/tag/v${r.version}`} rel="noopener">{c.github}</a>
      </p>
    </details>
  );
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <p className="small muted">{c.langNote} · <a href="/feed.xml">{c.rss}</a></p>
        <div style={{ marginTop: 24 }}>
          {recent.map((r, i) => <Item key={r.version} r={r} open={i === 0} />)}
          {older.length > 0 && (
            <details>
              <summary style={{ cursor: 'pointer', margin: '16px 0' }}>{c.showMore}</summary>
              {older.map((r) => <Item key={r.version} r={r} />)}
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
