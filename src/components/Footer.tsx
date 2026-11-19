import Link from 'next/link';
import { getDict } from '@/i18n';
import { REPO_URL, type Locale } from '@/i18n/config';

export default function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <strong>Wal-Asr</strong>
          <p className="small muted">{d.footer.rights}</p>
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
