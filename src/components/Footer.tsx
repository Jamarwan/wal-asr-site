import Link from 'next/link';
import { getDict } from '@/i18n';
import { REPO_URL, type Locale } from '@/i18n/config';

export default function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  // Année de départ du projet : « 2026 » puis « 2026–2027 », etc. (calculée à chaque déploiement)
  const now = new Date().getFullYear();
  const year = now > 2026 ? `2026–${now}` : '2026';
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <Link href={`/${locale}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', color: 'inherit' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/walasr-emblem.svg" alt="" width={32} height={32} style={{ height: 32, width: 32, flexShrink: 0 }} />
            <strong style={{ fontSize: '1.2rem' }}>Wal-Asr</strong>
          </Link>
          <p className="small muted" style={{ marginTop: 6 }}>{d.footer.rights.replace('{year}', year)}</p>
        </div>
        <nav aria-label="Footer">
          <Link href={`/${locale}/download`}>{d.nav.download}</Link>
          <Link href={`/${locale}/docs`}>{d.nav.docs}</Link>
          <Link href={`/${locale}/community`}>{d.nav.community}</Link>
          <Link href={`/${locale}/privacy`}>{d.nav.privacy}</Link>
          <a href={REPO_URL} rel="noopener">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
