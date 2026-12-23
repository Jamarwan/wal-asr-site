<div align="center">

<img src="public/brand/01_walasr.png" width="112" alt="Wal-Asr icon" />
<br><br>
<img src="public/brand/walasr-logo-petrol-header.png" width="320" alt="Wal-Asr petrol blue logo" />

<p><a href="README.md">Français</a> · <a href="README.ar.md">العربية</a></p>

</div>

# Wal-Asr website

Website of the Wal-Asr Android app (prayer times, Hijri calendar, crescent observation, sky, weather, Zakat). It is available in French, English and Arabic (RTL), built with Next.js (App Router) and deployed on Vercel. GPLv3 licence.

App repository: [github.com/Jamarwan/wal-asr](https://github.com/Jamarwan/wal-asr)

## What the site offers

- **Dashboard** (home page): dynamic sky banner, prayer times (day, week, month, year), Hijri calendar with exact-date entry and reverse conversion, crescent observation, weather and Moon. Optional prayer alert (Wal-Asr card-style pop-up and 2 beeps) while the page is open: `src/components/dashboard/PrayerAlert.tsx`.
- **Web tools** (`/tools`): prayer times, crescent observation and Zakat calculator.
- **Crescent observation** (`/tools/crescent`): reuses the app's "Lunar month calculation · Umm al-Qura" section, then a visibility calculator for any place. Details in the "Crescent observation" section below.
- **Prayer times** (`/tools/prayer-times`): besides the table, an "Astronomical & Fiqh Concordance" panel computed live for the chosen place, method, madhhab and date (`src/components/prayer/ConcordancePanel.tsx`, texts in `src/i18n/concordance.ts`). The "The Holy Kaaba · reference point" panel of the crescent page comes from `src/i18n/kaabaRef.ts`.
- **Zakat** (`/tools/zakat`): same calculation as the app (gold or silver nisab, carats, cash, receivables, stock, investments, debts, hawl), with live gold, silver and currency rates.
- **Content pages**: download (latest version via GitHub, Obtainium badge), what's new, documentation (with PDF studies per language), sky, weather, community, about, privacy.
- **Theme**: light by default, dark with an emerald background, or automatic following the system (button in the header, choice remembered).
- **Fonts**: Outfit for the interface (as in the app) and KFGQPC Hafs for all Quran verses.
- **Technical**: language chosen from the browser, sitemap, `robots.txt` and `feed.xml` feed.

## Principle: the site reuses the app's code

The Wal-Asr app remains the source of truth. The web demos therefore use exactly the same calculations as the app.

`scripts/sync.mjs` runs before `dev`, `build` and `typecheck` (or manually with `pnpm sync`). It looks for the app in this order:

1. `WALASR_APP_PATH`, a local folder containing the app repository;
2. the parent folder, if the site lives inside the app repository (`website/` folder);
3. otherwise, a shallow clone of `https://github.com/Jamarwan/wal-asr.git`, branch `main`. Repository or branch can be changed with `WALASR_APP_REPO` and `WALASR_APP_REF`.

It copies:

| From the app | To the site |
| --- | --- |
| Calculation code (`src/lib/adhan`, `hijri`, `hijriUmmAlQura`, `prayerProfile`, `crescentVisibility`, `zakat/*`, sky, weather, tides, translations…) | `src/shared/` |
| Logos, badges, screenshots, Moon photos (NASA SVS, 236 images), Saudi flag | `public/` |
| Umm al-Qura section texts (`TEXTS` block of `SaudiUmmAlQuraCard.tsx`, extracted automatically) | `src/shared/ummAlQuraTexts.ts` |
| Outfit fonts (4 weights) and KFGQPC Hafs | `public/fonts/` |
| Release notes | `public/data/releases.json` |

Two adaptations are applied during the copy, without touching the app repository. The script stops with a clear error if the app has changed and they no longer apply:

- the solar disc stays fully visible when its centre is on the horizon (`sunFade` rule of `skyBodies.ts`);
- Zakat rates go through the site route `/api/zakat-rates` instead of calling gold-api.com and open.er-api.com directly.

### Synchronised files: commit them

On Vercel and in CI (`VERCEL` or `CI` set), synchronisation is skipped and the site uses the files already in the repository. **`src/shared/` and the copies in `public/` must therefore be committed.** After a change in the app, run `pnpm sync`, check, then commit the result.

`src/shared/` is entirely deleted and recreated at each synchronisation: any new app file used by the site must be added to the list in `scripts/sync.mjs`.

## Development

Requirements: recent Node.js (compatible with Next.js 16) and pnpm 9 (`packageManager` in `package.json`).

```powershell
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck    # syncs, then tsc --noEmit
pnpm build
```

Before pushing: `pnpm sync && pnpm typecheck && pnpm build`.

## Zakat rates

- The page calls `/api/zakat-rates?s=XAU|XAG|FX`. The route (`src/app/api/zakat-rates/route.ts`) relays gold-api.com (gold, silver) and open.er-api.com (currencies), with a 15-minute cache. This avoids browser CORS blocks.
- The latest rates are kept in the browser (72 h at most). If rates are unavailable, no approximate price is invented: the user can enter prices manually.
- `src/proxy.ts` excludes `/api` from the language redirect: any new `api/` route works without a language prefix.

## Vercel deployment

1. Import this repository into Vercel (project root is the repository root).
2. Environment variable: `NEXT_PUBLIC_SITE_URL` = the final site address (default `https://walasr.vercel.app`).
3. To refresh the release notes at each app release, create a Deploy Hook in Vercel (Settings, Git, Deploy Hooks) and call it at the end of the app's release workflow:
   `curl -X POST "$VERCEL_DEPLOY_HOOK"` (address to store in the app repository secrets).
   Without it, the notes wait for the next deployment; the version shown on the Download page updates itself every hour (GitHub API, falling back to local notes).

## Crescent observation

The `/tools/crescent` page has two parts, both computed in the browser with `astronomy-engine` and the app's synchronised code.

**1. Umm al-Qura section (Makkah)**
- Kaaba observatory: UTC+3 time, weather, observation conditions (refraction, transparency, seeing).
- Hijri year results: active month, 29th-day review (conjunction before sunset, Moon setting after the Sun), verdict, audit and online verification.
- Single Kaaba banner: live, or frozen at the chosen event (conjunction, sunset, moonset, time above the horizon). The Sun and Moon cards give altitude, azimuth, zenith (sub-solar or sub-lunar point), speed, distance and illuminated percentage; a reticle marks the Moon.
- "Moon at this instant" cards (NASA photo, phase, age, elongation as seen from the ground) and "Naked-eye visibility" (Odeh and Yallop criteria, indicative markers). The Umm al-Qura calendar is a calendar criterion, not a visibility one: a note says so.

**2. "Crescent visibility, anywhere in the world" calculator**
- Place: the visitor's position by default (if the browser allows it), otherwise Makkah; or a city searched by hand.
- Result: verdict, visibility values, sky view at the best moment (sunset + 4/9 of the sunset-to-moonset lag) with the NASA Moon photo oriented as seen from the place, and the "Naked-eye visibility" block.
- Altitude: the real altitude of the place. GPS altitude if the browser provides it, otherwise Open-Meteo's terrain model; Makkah uses the Kaaba's altitude (277 m).
- Moon photo: same rules as the app (`getMoonView`, photo chosen by illuminated fraction and side, rotation by local orientation, black disc and discreet halo). It is not a photo taken that evening: it is the NASA photo closest to the computed phase.

**Data sent to third parties**: a city search (Open-Meteo), a place's altitude (Open-Meteo) and, with "My position", the country (BigDataCloud) receive coordinates. The site does not store them. The Privacy page must say so.

The texts of these components are in `src/i18n/uaq.ts` (FR, EN, AR). The components are in `src/components/uaq/`.

## Structure

```
scripts/sync.mjs          copies from the app (see above)
src/proxy.ts              redirects to /fr, /en or /ar based on Accept-Language
src/i18n/                 texts: fr.ts (reference), en.ts, ar.ts, zakat.ts, uaq.ts (crescent tool), concordance.ts, kaabaRef.ts, prayerAlert.ts, config.ts
src/app/[lang]/           pages (home, tools, download, changelog, docs, sky, weather, community, about, privacy)
src/app/api/              server routes (zakat-rates)
src/components/           header, footer, ToolsIndex, galleries, ZakatTool, StudiesList…
src/components/dashboard/ dashboard: banner, calendar, prayer times
src/components/prayer/    prayer-times page: astronomy and fiqh concordance panel
src/components/uaq/       crescent tool: Umm al-Qura section, Kaaba banner, sky view, naked-eye visibility
src/lib/                  site-specific utilities (releases, seo, storage, locale…)
src/shared/               synchronised copy of the app (do not edit by hand)
src/lib/theme.ts          light / dark / auto theme (with ThemeScript and ThemeToggle in components/)
src/stubs/                web replacements for React Native modules (react-native, async-storage…)
public/                   brand, screenshots, Moon, PDF studies (public/docs/studies)
```

## Adding or changing content

- **Texts**: edit `fr.ts` first (it is the reference), then `en.ts` and `ar.ts`. The three languages must stay aligned.
- **New page**: create `src/app/[lang]/<path>/page.tsx`, use `pageMeta` for SEO and add the path to `src/app/sitemap.ts`.
- **PDF studies**: drop the files in `public/docs/studies/` and declare them in `StudiesList.tsx`.
- **Google Play and App Store buttons** (Download page): inactive until the app is published there. Replace them with the real links at release.

## Licence

GPLv3, like the app.
