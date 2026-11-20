import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import QRCode from 'qrcode';
import { getDict } from '@/i18n';
import { APK_URL, OBTAINIUM_URL, RELEASES_URL, num } from '@/i18n/config';
import { resolveLocale, type PageProps } from '@/lib/locale';
import { pageMeta } from '@/lib/seo';
import { getLatestRelease } from '@/lib/releases';

export const revalidate = 3600;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const l = await resolveLocale(params);
  return pageMeta(l, '/download', getDict(l).download.title);
}

export default async function Download({ params }: PageProps) {
  const l = await resolveLocale(params);
  const d = getDict(l).download;
  const rel = await getLatestRelease();
  const qr = await QRCode.toString(APK_URL, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' });
  const date = rel.publishedAt
    ? new Intl.DateTimeFormat(l === 'ar' ? 'ar-u-nu-arab' : l, { dateStyle: 'long' }).format(new Date(rel.publishedAt))
    : null;
  return (
    <>
      <section className="section">
        <div className="wrap">
          <h1>{d.title}</h1>
          <p className="lead">{d.lead}</p>
          <div className="grid c2" style={{ marginTop: 28, alignItems: 'stretch' }}>
            <div className="card gold" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <p className="small muted" style={{ marginBottom: 4 }}>{d.latest}</p>
              <h2 style={{ marginBottom: 4 }}>
                <span className="ltr">v{num(rel.version, 'fr')}</span>
              </h2>
              {date && <p className="muted small">{d.published} {date}{rel.sizeMb ? ` · ${num(rel.sizeMb, l)} MB` : ''}</p>}
              <div className="hero-actions">
                <a className="btn btn-primary" href={APK_URL}>{d.apk}</a>
                <a className="btn btn-accent" href={OBTAINIUM_URL}>{d.obtainium}</a>
              </div>
              <p className="small" style={{ marginTop: 16 }}>
                <a href={RELEASES_URL} rel="noopener">{d.allVersions}</a>
              </p>
              {rel.sha256 && (
                <>
                  <p className="small muted" style={{ marginBottom: 2 }}>{d.sha}</p>
                  <code className="ltr small" style={{ wordBreak: 'break-all' }}>{rel.sha256}</code>
                  <p className="small muted">{d.shaNote}</p>
                </>
              )}
            </div>
            <div className="card" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <div className="qr" dangerouslySetInnerHTML={{ __html: qr }} role="img" aria-label="QR code" />
              <p className="small muted" style={{ marginTop: 12, marginBottom: 0 }}>{d.qr}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap grid c2">
          <div>
            <h2>{d.stepsTitle}</h2>
            <ol>{d.steps.map((s) => <li key={s} style={{ marginBottom: 8 }}>{s}</li>)}</ol>
          </div>
          <div>
            <h2>{d.obtainiumTitle}</h2>
            <p>{d.obtainiumText}</p>
            <a className="btn btn-ghost" style={{ color: 'var(--accent)' }} href={OBTAINIUM_URL}>{d.obtainium}</a>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{d.storesTitle}</h2>
          <p className="lead">{d.storesText}</p>
          <div className="hero-actions" aria-label={d.storeNote} style={{ alignItems: 'center' }}>
            <span aria-disabled="true" style={{ opacity: 0.55, display: 'inline-flex' }}>
              <Image src="/brand/badges/googleplay.png" alt={`Google Play – ${d.soon}`} width={180} height={54} style={{ height: 44, width: 'auto' }} />
            </span>
            <span aria-disabled="true" style={{ opacity: 0.55, display: 'inline-flex' }}>
              <Image src="/brand/badges/appstore.png" alt={`App Store – ${d.soon}`} width={160} height={54} style={{ height: 44, width: 'auto' }} />
            </span>
            <span className="badge">
              <span aria-hidden="true">⏳</span>
              <span>{d.soon}</span>
            </span>
          </div>
          <p className="small muted" style={{ marginTop: 12 }}>{d.android} · {d.ios}</p>
          <p style={{ marginTop: 24 }}><Link href={`/${l}/changelog`}>{getDict(l).nav.changelog} →</Link></p>
        </div>
      </section>
    </>
  );
}
