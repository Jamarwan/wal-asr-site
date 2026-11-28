import Link from 'next/link';
import type { Locale } from '@/i18n/config';
import type { Dict } from '@/i18n';
import { ZAKAT_PAGE } from '@/i18n/zakat';
import './tools.css';

/** Page d'index « Outils web » : une carte par outil. */
export default function ToolsIndex({ locale, d }: { locale: Locale; d: Dict }) {
  const cards = [
    { href: 'prayer-times', ...d.tools.prayer },
    { href: 'crescent', ...d.tools.crescent },
    { href: 'zakat', ...ZAKAT_PAGE[locale].card },
  ];
  return (
    <div className="tools-index">
      <div className="grid c3">
        {cards.map((c) => (
          <Link key={c.href} href={`/${locale}/tools/${c.href}`} className="card gold" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', height: '100%' }}>
            <h3 style={{ marginTop: 0 }}>{c.t}</h3>
            <p className="muted" style={{ flex: 1, marginBottom: 20 }}>{c.d}</p>
            <span className="btn btn-accent" style={{ alignSelf: 'flex-start', marginTop: 'auto' }}>{d.tools.open}</span>
          </Link>
        ))}
      </div>
      <p className="small muted" style={{ marginTop: 20, marginBottom: 0 }}>{d.tools.disclaimer}</p>
    </div>
  );
}
