// Relais des cours utilisés par le calculateur de Zakat (mêmes sources que l'application).
// Le navigateur appelle cette route du site : pas de blocage CORS, et un cache de 15 minutes côté serveur.
const UPSTREAM: Record<string, string> = {
  XAU: 'https://api.gold-api.com/price/XAU',
  XAG: 'https://api.gold-api.com/price/XAG',
  FX: 'https://open.er-api.com/v6/latest/USD',
};

export const revalidate = 900;

export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('s') ?? '';
  const url = UPSTREAM[key];
  if (!url) return Response.json({ error: 'unknown source' }, { status: 400 });
  try {
    const r = await fetch(url, { next: { revalidate: 900 }, headers: { 'User-Agent': 'WalAsrSite/1.0' } });
    if (!r.ok) return Response.json({ error: `upstream ${r.status}` }, { status: 502 });
    const data = await r.json();
    return Response.json(data, { headers: { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' } });
  } catch {
    return Response.json({ error: 'upstream unreachable' }, { status: 502 });
  }
}
