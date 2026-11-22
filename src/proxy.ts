import { NextResponse, type NextRequest } from 'next/server';

const LOCALES = ['fr', 'en', 'ar'];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`))) return;
  const accept = req.headers.get('accept-language') ?? '';
  const pref = accept.split(',').map((p) => p.trim().slice(0, 2).toLowerCase()).find((c) => LOCALES.includes(c)) ?? 'fr';
  const url = req.nextUrl.clone();
  url.pathname = `/${pref}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next|api|brand|shots|data|icon\\.png|favicon|robots\\.txt|sitemap\\.xml|feed\\.xml|.*\\..*).*)'],
};
