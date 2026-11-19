import type { Metadata } from 'next';
import { getDict } from '@/i18n';
import { REPO_URL } from '@/i18n/config';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/community', getDict(l).community.title);
}

export default async function Community({ params }: PageProps) {
  const l = await resolveLocale(params);
  const c = getDict(l).community;
  const licenseFile = l === 'fr' ? 'LICENSE.md' : `docs/community/LICENSE.${l}.md`;
  const conductFile = l === 'fr' ? 'CODE_OF_CONDUCT.md' : `docs/community/CODE_OF_CONDUCT.${l}.md`;
  return (
    <section className="section">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <h1>{c.title}</h1>
        <p className="lead">{c.lead}</p>
        <div className="grid c2" style={{ marginTop: 24 }}>
          <article className="card gold">
            <h3>{c.license} · GPLv3</h3>
            <p className="muted">{c.licenseText}</p>
            <a href={`${REPO_URL}/blob/main/${licenseFile}`} rel="noopener">{c.license_link}</a>
          </article>
          <article className="card gold">
            <h3>{c.contribute}</h3>
            <p className="muted">{c.contributeText}</p>
            <p style={{ margin: 0 }}>
              <a href={`${REPO_URL}/issues`} rel="noopener">{c.issues}</a> · <a href={REPO_URL} rel="noopener">{c.source}</a> ·{' '}
              <a href={`${REPO_URL}/blob/main/${conductFile}`} rel="noopener">{c.conduct}</a>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
