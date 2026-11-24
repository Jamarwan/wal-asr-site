// Copie dans website/ les fichiers de l'application utilisés par le site.
// Source de vérité unique : le dépôt de l'application (src/lib, assets, release-notes).
//
// Où est l'application ?
//   1. WALASR_APP_PATH, si défini (dossier local du dépôt de l'application) ;
//   2. le dossier parent, si le site vit dans le dépôt de l'application (website/) ;
//   3. sinon, clone superficiel de WALASR_APP_REPO (défaut : Jamarwan/wal-asr) à WALASR_APP_REF (défaut : main).
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const site = resolve(here, '..');

const looksLikeApp = (dir) => existsSync(join(dir, 'src/lib/adhan')) && existsSync(join(dir, 'release-notes'));

function locateApp() {
  if (process.env.VERCEL || process.env.CI) {
    console.log('Environnement CI/Vercel détecté — synchronisation ignorée (utilisation des fichiers commités).');
    return null;
  }
  const fromEnv = process.env.WALASR_APP_PATH;
  if (fromEnv) {
    const dir = resolve(fromEnv);
    if (!looksLikeApp(dir)) throw new Error(`WALASR_APP_PATH ne contient pas l'application : ${dir}`);
    return dir;
  }
  const parent = resolve(site, '..');
  if (looksLikeApp(parent)) return parent;

  // Si on est sur Vercel/CI ou si les fichiers partagés sont déjà dans le dépôt, pas besoin de cloner
  if (process.env.VERCEL || process.env.CI || existsSync(join(site, 'src/shared/adhan'))) {
    console.log('Environnement CI/Vercel ou fichiers partagés déjà présents — synchronisation ignorée.');
    return null;
  }

  const repo = process.env.WALASR_APP_REPO ?? 'https://github.com/Jamarwan/wal-asr.git';
  const ref = process.env.WALASR_APP_REF ?? 'main';
  const cache = join(site, '.cache/wal-asr');
  rmSync(cache, { recursive: true, force: true });
  mkdirSync(dirname(cache), { recursive: true });
  console.log(`Clonage de ${repo} (${ref})…`);
  // Clone léger : seuls les dossiers utiles sont récupérés (pas l'APK, l'audio ni android/).
  const git = (args, cwd) => execFileSync('git', args, { stdio: 'inherit', cwd });
  try {
    git(['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', ref, repo, cache]);
    git(['sparse-checkout', 'set', '--no-cone', '/src/lib/', '/src/assets/', '/release-notes/', '/assets/*.png', '/assets/*.svg', '/assets/screenshots/', '/assets/badges/', '/assets/fonts/', '/android/app/src/main/assets/fonts/'], cache);
    if (!looksLikeApp(cache)) throw new Error('Le dépôt cloné ne ressemble pas à Wal-Asr.');
    return cache;
  } catch (err) {
    if (existsSync(join(site, 'src/shared/adhan'))) {
      console.warn('Impossible de cloner l’application, utilisation des fichiers partagés du dépôt.');
      return null;
    }
    throw err;
  }
}

const repo = locateApp();
if (!repo) {
  process.exit(0);
}

const copy = (from, to) => {
  const src = join(repo, from);
  if (!existsSync(src)) throw new Error(`Fichier manquant : ${from}`);
  const dst = join(site, to);
  mkdirSync(dirname(dst), { recursive: true });
  cpSync(src, dst, { recursive: true });
};

// 1. Code de calcul et astronomie (TypeScript pur, sans dépendance React Native)
rmSync(join(site, 'src/shared'), { recursive: true, force: true });
copy('src/lib/adhan', 'src/shared/adhan');
copy('src/lib/compass/qiblaMath.ts', 'src/shared/compass/qiblaMath.ts');
for (const f of [
  'astronomyPhysics',
  'timeZoneUtils',
  'crescentVisibility',
  'hijriUmmAlQura',
  'hijri',
  'prayerProfile',
  'skyBodies',
  'moonDisplay',
  'moonFrameMath',
  'moonFrameData',
  'celestialService',
  'starSpectra',
  'skyPath',
  'defaultLocation',
  'weatherService',
  'ephemeris',
  'astronomyMetrics',
  'tidesService',
  // Calcul du mois lunaire Oumm al-Qura et observatoire de la Kaaba (page /tools/crescent)
  'hijriSyncService',
]) {
  copy(`src/lib/${f}.ts`, `src/shared/${f}.ts`);
}
// Moteur de bannière de l'application (lui-même, sans copie allégée) : composant RN importé via les stubs src/stubs.
{
  const src = join(repo, 'src/components/DynamicBanner.tsx');
  if (existsSync(src)) {
    const dst = join(site, 'src/shared/DynamicBanner.tsx');
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, readFileSync(src, 'utf8').replaceAll('"../lib/', '"./'));
  }
}
copy('src/lib/i18n/translations.ts', 'src/shared/i18n/translations.ts');

// Textes de la carte Oumm al-Qura : extraits tels quels de l'application (bloc « const TEXTS = {...} »), pour ne pas les dupliquer.
{
  const src = readFileSync(join(repo, 'src/components/SaudiUmmAlQuraCard.tsx'), 'utf8');
  const start = src.indexOf('const TEXTS = {');
  const end = src.indexOf('\nfunction formatMakkahClock');
  if (start < 0 || end < 0 || end < start) throw new Error('sync : bloc TEXTS introuvable dans SaudiUmmAlQuraCard.tsx (l\'app a changé) — adapter scripts/sync.mjs');
  const block = src.slice(start + 'const TEXTS = '.length, end).trim();
  writeFileSync(
    join(site, 'src/shared/ummAlQuraTexts.ts'),
    `// Généré par scripts/sync.mjs depuis SaudiUmmAlQuraCard.tsx : ne pas modifier à la main.\nimport { toArabicDigits } from './i18n/translations';\n\nexport const UAQ_TEXTS = ${block}\n`,
  );
}

// Zakat : calcul, saisie et cours des métaux (TypeScript pur). Les cours passent par la route du site /api/zakat-rates
// (même données que l'app : gold-api.com et open.er-api.com), ce qui évite les blocages CORS du navigateur.
for (const f of ['types', 'parseZakatAmount', 'zakatCalculator', 'zakatRatesService']) {
  copy(`src/lib/zakat/${f}.ts`, `src/shared/zakat/${f}.ts`);
}
{
  const f = join(site, 'src/shared/zakat/zakatRatesService.ts');
  let txt = readFileSync(f, 'utf8');
  const rules = [
    ["'https://api.gold-api.com/price/XAU'", "'/api/zakat-rates?s=XAU'"],
    ["'https://api.gold-api.com/price/XAG'", "'/api/zakat-rates?s=XAG'"],
    ["'https://open.er-api.com/v6/latest/USD'", "'/api/zakat-rates?s=FX'"],
  ];
  for (const [from, to] of rules) {
    if (!txt.includes(from)) throw new Error(`sync : URL ${from} introuvable dans zakatRatesService.ts (l'app a changé) — adapter scripts/sync.mjs et src/app/api/zakat-rates/route.ts`);
    txt = txt.replace(from, to);
  }
  writeFileSync(f, txt);
}

// Adaptation propre au site : le disque solaire reste pleinement visible jusqu'à -0,25° d'altitude apparente et disparaît
// vers -0,5°. Au coucher exact (bord supérieur sur l'horizon, centre vers -0,3°), on voit ainsi le soleil se coucher
// au lieu d'un ciel vide (repères « Coucher » du simulateur, simulation du 29e jour d'Oumm al-Qura).
// L'app l'estompe dès l'horizon (smoothstep jusqu'à 0,4°) ; sa règle n'est PAS modifiée dans le dépôt de l'app.
{
  const f = join(site, 'src/shared/skyBodies.ts');
  const before = 'const sunFade = smoothstep(BANNER_DAY_ALTITUDE, 0.4, opt.sunAlt);';
  const after = 'const sunFade = smoothstep(-0.5, -0.25, opt.sunAlt); // adaptation site (voir scripts/sync.mjs)';
  const txt = readFileSync(f, 'utf8');
  if (txt.includes(after)) { /* déjà adapté */ }
  else if (txt.includes(before)) writeFileSync(f, txt.replace(before, after));
  else throw new Error('sync : règle sunFade introuvable dans skyBodies.ts (le moteur de l\'app a changé) — adapter scripts/sync.mjs');
}

// 2. Modèles SVG de la bannière
mkdirSync(join(site, 'src/shared/banners'), { recursive: true });
for (const f of ['bannerBg1Svg', 'bannerSvg', 'bannerBg3Svg', 'bannerBg4Svg', 'bannerBg5Svg', 'bannersCatalog']) {
  copy(`src/assets/${f}.ts`, `src/shared/banners/${f}.ts`);
}

// Photos de la Lune (tableau de bord)
rmSync(join(site, 'public/moon'), { recursive: true, force: true });
copy('src/assets/moonPhases', 'public/moon');

// 2. Marque
rmSync(join(site, 'public/brand'), { recursive: true, force: true });
for (const f of [
  'walasr-logo-cream-header.png',
  'walasr-logo-petrol-header.png',
  'walasr-logo-gold-header.png',
  'walasr_logo_ar_cream.png',
  'walasr_logo_ar_petrol.png',
  'walasr_logo_ar_gold.png',
  '01_walasr.png',
  'favicon.png',
]) copy(`assets/${f}`, `public/brand/${f}`);
const emblemSrc = join(repo, 'assets/01_walasr_foreground_inlined.svg');
if (existsSync(emblemSrc)) {
  const emblemSvg = readFileSync(emblemSrc, 'utf8')
    .replace('viewBox="0 0 1024 1024"', 'viewBox="197 197 630 630"');
  writeFileSync(join(site, 'public/brand/walasr-emblem.svg'), emblemSvg);
}
for (const f of ['googleplay.png', 'appstore.png', 'github.png', 'obtainium.png', 'fdroid.png']) {
  copy(`assets/badges/${f}`, `public/brand/badges/${f}`);
}
copy('assets/favicon.png', 'public/icon.png');
copy('src/assets/flag_saudi.png', 'public/brand/flag_saudi.png');
// Police du Coran (King Fahd Complex, Hafs) pour les versets et sourates
copy('assets/fonts/KFGQPCHafs.ttf', 'public/fonts/KFGQPCHafs.ttf');
// Police de l'interface (Outfit), mêmes fichiers que l'application
for (const f of ['Outfit-Regular', 'Outfit-Medium', 'Outfit-SemiBold', 'Outfit-Bold']) {
  copy(`android/app/src/main/assets/fonts/${f}.ttf`, `public/fonts/${f}.ttf`);
}

// 3. Captures
rmSync(join(site, 'public/shots'), { recursive: true, force: true });
for (const l of ['fr', 'en', 'ar']) {
  copy(`assets/screenshots/sc_${l}`, `public/shots/${l}/app`);
  copy(`assets/screenshots/widgets/w_${l}`, `public/shots/${l}/widgets`);
}
copy('assets/screenshots/AOD', 'public/shots/aod');

// 4. Lune
rmSync(join(site, 'public/moon'), { recursive: true, force: true });
copy('src/assets/moonPhases', 'public/moon');

// 5. Notes de version -> JSON (lisible au build, sans dépendre du chemin du dépôt)
const notesDir = join(repo, 'release-notes');
const notes = readdirSync(notesDir)
  .map((f) => /^RELEASE_NOTES_v(\d+\.\d+\.\d+)\.md$/.exec(f))
  .filter(Boolean)
  .map((m) => ({ version: m[1], body: readFileSync(join(notesDir, m[0]), 'utf8') }))
  .sort((a, b) => b.version.localeCompare(a.version, undefined, { numeric: true }));
mkdirSync(join(site, 'public/data'), { recursive: true });
writeFileSync(join(site, 'public/data/releases.json'), JSON.stringify(notes));

console.log(`sync OK — ${notes.length} notes de version`);
