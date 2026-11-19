import { marked } from 'marked';
import local from '../../public/data/releases.json';

export interface ReleaseNote { version: string; body: string }
export const LOCAL_RELEASES = local as ReleaseNote[];

export interface LatestRelease {
  version: string;
  publishedAt: string | null;
  sha256: string | null;
  sizeMb: number | null;
  url: string;
}

/** Dernière version publiée sur GitHub (rafraîchie toutes les heures), avec repli local. */
export async function getLatestRelease(): Promise<LatestRelease> {
  const fallback: LatestRelease = {
    version: LOCAL_RELEASES[0]?.version ?? '',
    publishedAt: null,
    sha256: null,
    sizeMb: null,
    url: 'https://github.com/Jamarwan/wal-asr/releases/latest',
  };
  try {
    const res = await fetch('https://api.github.com/repos/Jamarwan/wal-asr/releases/latest', {
      next: { revalidate: 3600 },
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return fallback;
    const j = await res.json();
    const apk = (j.assets ?? []).find((a: { name: string }) => a.name === 'walasr.apk');
    const digest: string | undefined = apk?.digest;
    return {
      version: String(j.tag_name ?? '').replace(/^v/, '') || fallback.version,
      publishedAt: j.published_at ?? null,
      sha256: digest?.startsWith('sha256:') ? digest.slice(7) : null,
      sizeMb: apk?.size ? Math.round((apk.size / 1048576) * 10) / 10 : null,
      url: j.html_url ?? fallback.url,
    };
  } catch {
    return fallback;
  }
}

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false, gfm: true }) as string;
}

export function noteTitle(body: string): string {
  const m = /^#\s+(.+)$/m.exec(body);
  return m ? m[1].trim() : '';
}
