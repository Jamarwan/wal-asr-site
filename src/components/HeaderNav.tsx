'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LOCALES, LOCALE_LABEL, type Locale } from '@/i18n/config';
import ThemeToggle from './ThemeToggle';

export default function HeaderNav({ locale, items, menuLabel, langLabel }: {
  locale: Locale; items: { href: string; label: string }[]; menuLabel: string; langLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? `/${locale}`;
  const rest = path.replace(/^\/(fr|en|ar)/, '');
  return (
    <>
      <button className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((v) => !v)}>
        {menuLabel}
      </button>
      <nav id="site-nav" className={`nav${open ? ' open' : ''}`} onClick={() => setOpen(false)}>
        {items.map((it) => (
          <Link key={it.href} href={it.href} aria-current={path === it.href || path.startsWith(it.href + '/') ? 'page' : undefined}>
            {it.label}
          </Link>
        ))}
        <div className="lang" role="group" aria-label={langLabel}>
          {LOCALES.map((l) => (
            <Link
              key={l}
              href={`/${l}${rest}`}
              hrefLang={l}
              lang={l}
              title={LOCALE_LABEL[l]}
              aria-label={LOCALE_LABEL[l]}
              aria-current={l === locale ? 'true' : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/flags/${l}.svg`}
                alt={LOCALE_LABEL[l]}
                width="22"
                height="16"
                className="flag-img"
              />
            </Link>
          ))}
        </div>
        <ThemeToggle locale={locale} />
      </nav>
    </>
  );
}
