import Link from 'next/link';
import { getDict } from '@/i18n';
import type { Locale } from '@/i18n/config';
import HeaderNav from './HeaderNav';
import { getDashDict } from '@/i18n/dashboard';

export default function Header({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const ar = locale === 'ar';
  const dark = ar ? '/brand/walasr_logo_ar_cream.png' : '/brand/walasr-logo-cream-header.png';
  const light = ar ? '/brand/walasr_logo_ar_petrol.png' : '/brand/walasr-logo-petrol-header.png';
  const items = [
    ['/about', getDashDict(locale).navAbout], ['/tools', d.nav.tools],
    ['/changelog', d.nav.changelog], ['/docs', d.nav.docs], ['/download', d.nav.download],
  ] as const;
  return (
    <header className="header">
      <div className="wrap">
        <Link className="brand" href={`/${locale}`} aria-label="Wal-Asr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-emblem" src="/brand/walasr-emblem.svg" alt="" width={48} height={48} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-light" src={light} alt="Wal-Asr" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="logo-dark" src={dark} alt="" aria-hidden />
        </Link>
        <HeaderNav locale={locale} items={items.map(([h, l]) => ({ href: `/${locale}${h}`, label: l }))} menuLabel={d.nav.menu} langLabel={d.nav.language} />
      </div>
    </header>
  );
}
