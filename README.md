<div align="center">

<img src="public/brand/01_walasr.png" width="112" alt="Icône de Wal-Asr" />
<br><br>
<img src="public/brand/walasr-logo-petrol-header.png" width="320" alt="Logo Wal-Asr bleu pétrole" />

<p align="center"><a href="README.en.md">English</a> · <a href="README.ar.md">العربية</a></p>

</div>

# Site web Wal-Asr

Site web de l'application Android Wal-Asr (horaires de prière, calendrier hégirien, observation du croissant, ciel, météo, Zakat). Il est en français, anglais et arabe (RTL), construit avec Next.js (App Router) et déployé sur Vercel. Licence GPLv3.

Dépôt de l'application : [github.com/Jamarwan/wal-asr](https://github.com/Jamarwan/wal-asr)

## Ce que propose le site

- **Tableau de bord** (page d'accueil) : bandeau de ciel dynamique, horaires de prière (jour, semaine, mois, année), calendrier hégirien avec saisie d'une date précise et conversion inverse, observation du croissant, météo et Lune. Alerte de prière facultative (fenêtre au style carte Wal-Asr et 2 bips) tant que la page est ouverte : `src/components/dashboard/PrayerAlert.tsx`.
- **Outils web** (`/tools`) : horaires de prière, observation du croissant et calculateur de Zakat.
- **Observation du croissant** (`/tools/crescent`) : reprend la section « Calcul du mois lunaire · Oumm al-Qura » de l'application, puis un calculateur de visibilité pour n'importe quel lieu. Détails dans la section « Observation du croissant » plus bas.
- **Horaires de prière** (`/tools/prayer-times`) : en plus du tableau, panneau « Harmonisation des éphémérides et du Fiqh » calculé en direct pour le lieu, la méthode, le madhhab et la date choisis (`src/components/prayer/ConcordancePanel.tsx`, textes dans `src/i18n/concordance.ts`). Le panneau « La Ste Kaaba · point de référence » de la page croissant vient de `src/i18n/kaabaRef.ts`.
- **Zakat** (`/tools/zakat`) : même calcul que l'application (nissâb or ou argent, carats, liquidités, créances, stock, placements, dettes, hawl), avec les cours de l'or, de l'argent et des devises en direct.
- **Pages de contenu** : télécharger (dernière version via GitHub, badge Obtainium), nouveautés, documentation (avec les études en PDF par langue), ciel, météo, communauté, à propos, confidentialité.
- **Thème** : clair par défaut, sombre avec fond émeraude, ou automatique selon le système (bouton dans l'en-tête, choix mémorisé).
- **Polices** : Outfit pour l'interface (comme l'application) et KFGQPC Hafs pour tous les versets.
- **Technique** : langue choisie selon le navigateur, sitemap, `robots.txt` et flux `feed.xml`.

## Principe : le site réutilise le code de l'application

L'application Wal-Asr reste la source de vérité. Les démos web utilisent donc exactement les mêmes calculs qu'elle.

`scripts/sync.mjs` s'exécute avant `dev`, `build` et `typecheck` (ou à la main avec `pnpm sync`). Il cherche l'application dans cet ordre :

1. `WALASR_APP_PATH`, un dossier local du dépôt de l'application ;
2. le dossier parent, si le site est dans le dépôt de l'application (dossier `website/`) ;
3. sinon, un clone léger de `https://github.com/Jamarwan/wal-asr.git`, branche `main`. On change de dépôt ou de branche avec `WALASR_APP_REPO` et `WALASR_APP_REF`.

Il copie :

| Depuis l'application | Vers le site |
| --- | --- |
| Code de calcul (`src/lib/adhan`, `hijri`, `hijriUmmAlQura`, `prayerProfile`, `crescentVisibility`, `zakat/*`, ciel, météo, marées, traductions…) | `src/shared/` |
| Logos, badges, captures, photos de la Lune (NASA SVS, 236 images), drapeau saoudien | `public/` |
| Textes de la section Oumm al-Qura (bloc `TEXTS` de `SaudiUmmAlQuraCard.tsx`, extrait automatiquement) | `src/shared/ummAlQuraTexts.ts` |
| Polices Outfit (4 graisses) et KFGQPC Hafs | `public/fonts/` |
| Notes de version | `public/data/releases.json` |

Deux adaptations sont appliquées pendant la copie, sans toucher au dépôt de l'application. Le script s'arrête avec une erreur claire si l'application a changé et qu'elles ne s'appliquent plus :

- le disque solaire reste pleinement visible quand son centre est sur l'horizon (règle `sunFade` de `skyBodies.ts`) ;
- les cours de la Zakat passent par la route du site `/api/zakat-rates` au lieu d'appeler directement gold-api.com et open.er-api.com.

### Fichiers synchronisés : à commiter

Sur Vercel et en CI (`VERCEL` ou `CI` définis), la synchronisation est ignorée et le site utilise les fichiers déjà présents dans le dépôt. **`src/shared/` et les copies dans `public/` doivent donc être commités.** Après un changement dans l'application, lancer `pnpm sync`, vérifier, puis commiter le résultat.

`src/shared/` est entièrement supprimé puis recréé à chaque synchronisation : tout nouveau fichier de l'application utilisé par le site doit être ajouté à la liste dans `scripts/sync.mjs`.

## Développement

Prérequis : Node.js récent (compatible Next.js 16) et pnpm 9 (`packageManager` du `package.json`).

```powershell
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # synchronise, puis tsc --noEmit
pnpm build
```

Avant de pousser : `pnpm sync && pnpm typecheck && pnpm build`.

## Cours de la Zakat

- La page appelle `/api/zakat-rates?s=XAU|XAG|FX`. La route (`src/app/api/zakat-rates/route.ts`) relaie gold-api.com (or, argent) et open.er-api.com (devises), avec 15 minutes de cache. Cela évite les blocages CORS du navigateur.
- Les derniers cours sont gardés dans le navigateur (72 h au maximum). Si les cours sont indisponibles, aucun prix approximatif n'est inventé : l'utilisateur peut saisir les prix lui-même.
- `src/proxy.ts` exclut `/api` de la redirection par langue : toute nouvelle route `api/` fonctionne sans préfixe de langue.

## Déploiement Vercel

1. Importer ce dépôt dans Vercel (la racine du projet est la racine du dépôt).
2. Variable d'environnement : `NEXT_PUBLIC_SITE_URL` = l'adresse finale du site (par défaut `https://walasr.vercel.app`).
3. Pour que les notes de version se mettent à jour à chaque version de l'application, créer un Deploy Hook dans Vercel (Settings, Git, Deploy Hooks) et l'appeler à la fin du workflow de publication de l'application :
   `curl -X POST "$VERCEL_DEPLOY_HOOK"` (adresse à stocker dans les secrets du dépôt de l'application).
   Sans cela, les notes attendent le prochain déploiement ; la version affichée sur la page Télécharger se met à jour toute seule toutes les heures (API GitHub, avec repli sur les notes locales).

## Observation du croissant

La page `/tools/crescent` a deux parties, toutes deux calculées dans le navigateur avec `astronomy-engine` et le code synchronisé de l'application.

**1. Section Oumm al-Qura (La Mecque)**
- Observatoire de la Kaaba : heure UTC+3, météo, conditions d'observation (réfraction, transparence, seeing).
- Résultats de l'année hégirienne : mois actif, examen du 29ᵉ jour (conjonction avant le coucher du Soleil, Lune couchée après lui), verdict, audit et vérification en ligne.
- Bannière unique de la Kaaba : en direct, ou figée sur l'instant de l'événement choisi (conjonction, coucher du Soleil, coucher de la Lune, durée de présence). Les cartes Soleil et Lune donnent altitude, azimut, zénith (point sub-solaire ou sub-lunaire), vitesse, distance et pourcentage éclairé ; une cible repère la Lune.
- Cartes « Lune à cet instant » (photo NASA, phase, âge, élongation vue du sol) et « Visibilité à l'œil nu » (critères d'Odeh et de Yallop, repères indicatifs). Le calendrier Oumm al-Qura est un critère de calendrier, pas de visibilité : une note l'indique.

**2. Calculateur « Visibilité du croissant, partout dans le monde »**
- Lieu : la position de l'internaute par défaut (si le navigateur l'autorise), sinon La Mecque ; ou une ville cherchée à la main.
- Résultat : verdict, valeurs de visibilité, vue du ciel au meilleur instant (coucher du Soleil + 4/9 du décalage des couchers) avec la photo NASA de la Lune orientée comme vue depuis le lieu, et le bloc « Visibilité à l'œil nu ».
- Altitude : celle du lieu, réelle. Altitude GPS si le navigateur la fournit, sinon modèle numérique de terrain d'Open-Meteo ; La Mecque utilise l'altitude de la Kaaba (277 m).
- Photo de la Lune : mêmes règles que l'application (`getMoonView`, photo choisie par fraction éclairée et côté, rotation selon l'orientation locale, disque noir et halo discret). Ce n'est pas une photo prise ce soir-là : c'est la photo NASA la plus proche de la phase calculée.

**Données envoyées à des tiers** : une recherche de ville (Open-Meteo), l'altitude d'un lieu (Open-Meteo) et, avec « Ma position », le pays (BigDataCloud) reçoivent des coordonnées. Le site ne les enregistre pas. La page Confidentialité doit le dire.

Les textes de ces composants sont dans `src/i18n/uaq.ts` (FR, EN, AR). Les composants sont dans `src/components/uaq/`.

## Structure

```
scripts/sync.mjs          copie depuis l'application (voir plus haut)
src/proxy.ts              redirection vers /fr, /en ou /ar selon Accept-Language
src/i18n/                 textes : fr.ts (référence), en.ts, ar.ts, zakat.ts, uaq.ts (outil croissant), concordance.ts, kaabaRef.ts, prayerAlert.ts, config.ts
src/app/[lang]/           pages (accueil, tools, download, changelog, docs, sky, weather, community, about, privacy)
src/app/api/              routes serveur (zakat-rates)
src/components/           en-tête, pied de page, ToolsIndex, galeries, ZakatTool, StudiesList…
src/components/dashboard/ tableau de bord : bandeau, calendrier, horaires de prière
src/components/prayer/    page horaires de prière : panneau d'harmonisation astronomie et fiqh
src/components/uaq/       outil croissant : section Oumm al-Qura, bannière de la Kaaba, vue du ciel, visibilité à l'œil nu
src/lib/                  utilitaires propres au site (releases, seo, stockage, locale…)
src/shared/               copie synchronisée de l'application (ne pas modifier à la main)
src/lib/theme.ts          thème clair / sombre / auto (avec ThemeScript et ThemeToggle dans components/)
src/stubs/                remplaçants web des modules React Native (react-native, async-storage…)
public/                   marque, captures, Lune, études PDF (public/docs/studies)
```

## Ajouter ou modifier du contenu

- **Textes** : modifier `fr.ts` d'abord (il sert de référence), puis `en.ts` et `ar.ts`. Les trois langues doivent rester alignées.
- **Nouvelle page** : créer `src/app/[lang]/<chemin>/page.tsx`, utiliser `pageMeta` pour le SEO et ajouter le chemin dans `src/app/sitemap.ts`.
- **Études PDF** : déposer les fichiers dans `public/docs/studies/` et les déclarer dans `StudiesList.tsx`.
- **Boutons Google Play et App Store** (page Télécharger) : inactifs tant que l'application n'y est pas publiée. Les remplacer par les vrais liens à la publication.

## Licence

GPLv3, comme l'application.
