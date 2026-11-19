import { LOCAL_RELEASES, noteTitle } from '@/lib/releases';
import { SITE_URL, RELEASES_URL } from '@/i18n/config';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const dynamic = 'force-static';

export function GET() {
  const items = LOCAL_RELEASES.slice(0, 20)
    .map(
      (r) => `<item><title>${esc(noteTitle(r.body) || `Wal-Asr v${r.version}`)}</title><link>${RELEASES_URL}/tag/v${r.version}</link><guid>${RELEASES_URL}/tag/v${r.version}</guid><description>${esc(r.body.slice(0, 600))}</description></item>`,
    )
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Wal-Asr</title><link>${SITE_URL}/fr/changelog</link><description>Nouveautés de Wal-Asr</description><language>fr</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
