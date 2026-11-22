import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LOCALES, dirOf, isLocale } from '@/i18n/config';
import { getDict } from '@/i18n';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeScript from '@/components/ThemeScript';
import '../globals.css';

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const metadata: Metadata = { icons: { icon: '/icon.png' } };

export default async function LangLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return (
    <html lang={lang} dir={dirOf(lang)} data-scroll-behavior="smooth" data-theme="light" suppressHydrationWarning>
      <head><ThemeScript /></head>
      <body>
        <a className="skip" href="#main">{d.nav.home}</a>
        <Header locale={lang} />
        <main id="main">{children}</main>
        <Footer locale={lang} />
      </body>
    </html>
  );
}
