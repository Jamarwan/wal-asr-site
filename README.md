# Site web Wal-Asr

Site vitrine en Next.js (App Router), en français, anglais et arabe (RTL), déployé sur Vercel.

## Principe

Ce dépôt est autonome. Le site réutilise le code et les images de l'application Wal-Asr, qui reste la source de vérité.

- `scripts/sync.mjs` s'exécute avant chaque `dev`, `build` et `typecheck`. Il cherche l'application dans cet ordre :
  1. `WALASR_APP_PATH`, un dossier local du dépôt de l'application ;
  2. le dossier parent, si le site est dans le dépôt de l'application (dossier `website/`) ;
  3. sinon, un clone léger (environ 45 Mo) de `https://github.com/Jamarwan/wal-asr.git`, branche `main`. On change de dépôt ou de branche avec `WALASR_APP_REPO` et `WALASR_APP_REF`.
- Il copie : le code de calcul (`src/lib/adhan`, `crescentVisibility`, `hijriUmmAlQura`, …) vers `src/shared/`, les logos, badges et captures vers `public/`, et les notes de version vers `public/data/releases.json`. Ces copies sont ignorées par git.
- Les démos web (horaires, croissant, convertisseur hégirien) utilisent donc exactement les mêmes calculs que l'application.
- La page Télécharger lit la dernière version via l'API GitHub (rafraîchie toutes les heures) et retombe sur les notes locales si l'API est indisponible.

## Développement

```powershell
cd website
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build
```

## Déploiement Vercel

1. Importer ce dépôt dans Vercel (la racine du projet est la racine du dépôt).
2. Variable d'environnement : `NEXT_PUBLIC_SITE_URL` = l'adresse finale du site (ex. `https://walasr.vercel.app` ou votre domaine).
3. Pour que le site se mette à jour à chaque version de l'application, créer un Deploy Hook dans Vercel (Settings, Git, Deploy Hooks) et l'appeler à la fin du workflow de publication de l'application :
   `curl -X POST "$VERCEL_DEPLOY_HOOK"` (adresse à stocker dans les secrets du dépôt de l'application).
   Sans cela, les notes de version attendent le prochain déploiement ; la version affichée sur la page Télécharger, elle, se met à jour toute seule toutes les heures.

## Structure

- `src/i18n/` : textes `fr.ts` (référence), `en.ts`, `ar.ts`.
- `src/app/[lang]/` : pages (accueil, télécharger, fonctionnalités, ciel, widgets, outils, nouveautés, aide, open source, confidentialité).
- `src/components/` : en-tête, bandeau de ciel dynamique, galeries, outils web.
- Les boutons Google Play et App Store de la page Télécharger sont inactifs (« Bientôt ») : remplacer par les vrais liens à la publication.
