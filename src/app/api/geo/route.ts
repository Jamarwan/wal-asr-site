import { NextResponse, type NextRequest } from 'next/server';

// Pays du visiteur d'après l'en-tête de Vercel (absent en local : le client se rabat sur sa langue et son fuseau).
export const dynamic = 'force-dynamic';

export function GET(req: NextRequest) {
  const country = req.headers.get('x-vercel-ip-country')?.toUpperCase() ?? null;
  return NextResponse.json({ country }, { headers: { 'Cache-Control': 'private, no-store' } });
}
