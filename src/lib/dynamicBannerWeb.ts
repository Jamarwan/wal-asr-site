import * as Astronomy from 'astronomy-engine';
import {
    DEFAULT_ATMOSPHERE,
    getApparentAltitude,
    calculateAtmosphericExtinction,
    computeDustFactor,
    smoothstep,
    getEffectiveCloudCover,
    isMoonUp,
} from '../shared/astronomyPhysics';
import {
    BANNER_DAY_ALTITUDE,
    BANNER_NIGHT_ALTITUDE,
    computeSkyBodies,
    buildSkyBodiesSvg,
    skyTopForViewBox,
    mosqueLayout,
    MOSQUE_LOCAL,
} from '../shared/skyBodies';
import { getMoonView } from '../shared/moonDisplay';
import { DEFAULT_LOCATION } from '../shared/defaultLocation';

export interface CurrentWeather {
    tempC?: number;
    surfacePressureHpa?: number;
    relativeHumidityPct?: number;
    conditionCode?: number;
    cloudCoverPct?: number;
    cloudCoverLowPct?: number;
    cloudCoverMidPct?: number;
    cloudCoverHighPct?: number;
    precipitationRateMmH?: number;
    windKph?: number;
    visibilityM?: number;
    dustUgM3?: number;
    aerosolOpticalDepth?: number;
}

export type BannerCyclePhase = 'day' | 'twilight' | 'night';

export interface BannerCycleTheme {
    phase: BannerCyclePhase;
    textPrimary: string;
    textSecondary: string;
    isNight: boolean;
    skyTop: string;
    isSkyDark: boolean;
    logoColor: string;
    logoVariant: 'cream' | 'petrol';
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
    badgeIcon: string;
}

export function getHexLuminance(hex: string): number {
    try {
        const clean = hex.replace('#', '').trim();
        const r = parseInt(clean.substring(0, 2), 16) / 255;
        const g = parseInt(clean.substring(2, 4), 16) / 255;
        const b = parseInt(clean.substring(4, 6), 16) / 255;
        if (isNaN(r) || isNaN(g) || isNaN(b)) return 0.1;
        const R = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
        const G = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
        const B = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);
        return 0.2126 * R + 0.7152 * G + 0.0722 * B;
    } catch {
        return 0.1;
    }
}

const NIGHT_ALT = BANNER_NIGHT_ALTITUDE;
const DAY_ALT = BANNER_DAY_ALTITUDE;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function parseHex(hex: string): number[] {
    const h = hex.replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function toHex(c: number[]): string {
    return '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
}

function lerpHex(a: string, b: string, t: number): string {
    const pa = parseHex(a);
    const pb = parseHex(b);
    return toHex(pa.map((v, i) => lerp(v, pb[i], t)));
}

interface TimeWeights {
    day: number;
    dusk: number;
    night: number;
}

function getTimeWeights(alt: number): TimeWeights {
    const day = smoothstep(0, 10, alt);
    const night = 1 - smoothstep(-9, -3, alt);
    const dusk = Math.max(0, 1 - day - night);
    return { day, dusk, night };
}

function mixByWeights(w: TimeWeights, dayC: string, duskC: string, nightC: string): string {
    const total = w.day + w.dusk + w.night || 1;
    const a = parseHex(dayC);
    const b = parseHex(duskC);
    const c = parseHex(nightC);
    return toHex(a.map((v, i) => (v * w.day + b[i] * w.dusk + c[i] * w.night) / total));
}

export function getSunAltitude(date: Date, lat: number, lon: number): number {
    try {
        const obs = new Astronomy.Observer(lat, lon, 0);
        const eq = Astronomy.Equator(Astronomy.Body.Sun, date, obs, true, true);
        return Astronomy.Horizon(date, obs, eq.ra, eq.dec, undefined).altitude;
    } catch {
        return -30;
    }
}

interface SkyPalette {
    top: string;
    mid: string;
    bot: string;
    star: number;
}

interface SkyKeyframe extends SkyPalette {
    alt: number;
}

const SKY_KEYFRAMES: SkyKeyframe[] = [
    { alt: 50, top: '#0d47a1', mid: '#1976d2', bot: '#90caf9', star: 0 },
    { alt: 20, top: '#1565c0', mid: '#2196f3', bot: '#b3e5fc', star: 0 },
    { alt: 6, top: '#1a4f8c', mid: '#4a97d0', bot: '#fce4a0', star: 0 },
    { alt: 1, top: '#33639f', mid: '#8fb0d6', bot: '#f6d9a8', star: 0.04 },
    { alt: 0, top: '#2f5a96', mid: '#86a4cc', bot: '#f4c98f', star: 0.1 },
    { alt: -3, top: '#28497f', mid: '#7a8fbd', bot: '#eca98a', star: 0.2 },
    { alt: -6, top: '#1c3463', mid: '#4f5e92', bot: '#b97f8e', star: 0.35 },
    { alt: -12, top: '#070e24', mid: '#0c1736', bot: '#16244a', star: 0.8 },
    { alt: -18, top: '#0B131E', mid: '#0B131E', bot: '#0B131E', star: 1 },
];

function getSkyPalette(
    alt: number,
    weather: CurrentWeather | null = null,
    warmthFactor: number = 0
): SkyPalette {
    const kf = SKY_KEYFRAMES;
    let pal: SkyPalette;
    if (alt >= kf[0].alt) pal = { ...kf[0] };
    else if (alt <= kf[kf.length - 1].alt) pal = { ...kf[kf.length - 1] };
    else {
        pal = { ...kf[kf.length - 1] };
        for (let i = 0; i < kf.length - 1; i++) {
            const hi = kf[i];
            const lo = kf[i + 1];
            if (alt <= hi.alt && alt >= lo.alt) {
                const t = (hi.alt - alt) / (hi.alt - lo.alt);
                pal = {
                    top: lerpHex(hi.top, lo.top, t),
                    mid: lerpHex(hi.mid, lo.mid, t),
                    bot: lerpHex(hi.bot, lo.bot, t),
                    star: lerp(hi.star, lo.star, t),
                };
                break;
            }
        }
    }

    const W = getTimeWeights(alt);

    if (warmthFactor > 0) {
        const warm = warmthFactor * W.dusk;
        pal.mid = lerpHex(pal.mid, '#c2410c', warm * 0.15);
        pal.bot = lerpHex(pal.bot, '#f59e0b', warm * 0.12);
    }

    if (weather) {
        const cloudCover = getEffectiveCloudCover(weather);
        const code = weather.conditionCode ?? 800;
        const dust = weather.dustUgM3 ?? DEFAULT_ATMOSPHERE.dustUgM3;
        const aod = weather.aerosolOpticalDepth ?? DEFAULT_ATMOSPHERE.aerosolOpticalDepth;
        const isRain = (code >= 200 && code < 600) || (weather.precipitationRateMmH ?? 0) > 0.1;
        const isStorm = code >= 200 && code < 300;

        const precipW = W.day + W.dusk * 0.6;
        if (isStorm) {
            pal.top = lerpHex(pal.top, '#1e293b', 0.85 * precipW);
            pal.mid = lerpHex(pal.mid, '#334155', 0.85 * precipW);
            pal.bot = lerpHex(pal.bot, '#475569', 0.80 * precipW);
        } else if (isRain) {
            pal.top = lerpHex(pal.top, '#334155', 0.75 * precipW);
            pal.mid = lerpHex(pal.mid, '#475569', 0.75 * precipW);
            pal.bot = lerpHex(pal.bot, '#64748b', 0.70 * precipW);
        } else {
            const overcastFactor = clamp01((cloudCover - 10) / 55) * W.day;
            pal.top = lerpHex(pal.top, '#adb7c3', overcastFactor);
            pal.mid = lerpHex(pal.mid, '#bdc5cf', overcastFactor);
            pal.bot = lerpHex(pal.bot, '#d3d8df', overcastFactor);
        }

        const duskCloud = Math.min(0.5, cloudCover / 100) * smoothstep(10, 40, cloudCover) * W.dusk;
        if (duskCloud > 0) {
            pal.mid = lerpHex(pal.mid, '#c98a9a', duskCloud * 0.35);
            pal.bot = lerpHex(pal.bot, '#f59e5b', duskCloud * 0.50);
        }

        const nightCloud = Math.min(0.55, cloudCover / 100) * smoothstep(15, 45, cloudCover) * W.night;
        if (nightCloud > 0) {
            pal.top = lerpHex(pal.top, '#090d16', nightCloud);
            pal.mid = lerpHex(pal.mid, '#0f172a', nightCloud);
            pal.bot = lerpHex(pal.bot, '#1e293b', nightCloud);
        }

        const dustFactor = computeDustFactor(dust, aod, weather.visibilityM ?? DEFAULT_ATMOSPHERE.visibilityM);
        if (dustFactor > 0.05) {
            const dayHaze = Math.min(0.40, dustFactor * 0.5) * W.day;
            if (dayHaze > 0) {
                pal.mid = lerpHex(pal.mid, '#cbd5e1', dayHaze * 0.25);
                pal.bot = lerpHex(pal.bot, '#e0f2fe', dayHaze * 0.45);
            }
            const sunsetHaze = Math.min(0.35, dustFactor * 0.45) * W.dusk;
            if (sunsetHaze > 0) {
                pal.mid = lerpHex(pal.mid, '#c2410c', sunsetHaze * 0.6);
                pal.bot = lerpHex(pal.bot, '#f59e0b', sunsetHaze);
            }
            const nightHaze = Math.min(0.65, dustFactor * 0.70) * W.night;
            if (nightHaze > 0) {
                pal.top = lerpHex(pal.top, '#14151f', nightHaze * 0.40);
                pal.mid = lerpHex(pal.mid, '#221d24', nightHaze * 0.65);
                pal.bot = lerpHex(pal.bot, '#3d2e20', nightHaze * 0.85);
            }
        }
    }

    return pal;
}

const LANDSCAPE: Array<[string, string]> = [
    ['#fbd7b2', '#0B131E'],
    ['#eebe8b', '#132132'],
    ['#b9864f', '#1A2D42'],
    ['#ad6e2e', '#0E1825'],
    ['#a36325', '#080E17'],
    ['#f1c774', '#0E1825'],
    ['#f4c764', '#132132'],
    ['#e8b25d', '#1A2D42'],
    ['#e4ae57', '#1A2D42'],
    ['#eed89e', '#101B2B'],
    ['#ddc997', '#1D222A'],
    ['#c29676', '#201D21'],
    ['#86705c', '#1C1F24'],
    ['#91624c', '#1E1A1E'],
    ['#b99a7e', '#25282F'],
    ['#964f35', '#1F1718'],
    ['#a99fa1', '#22252C'],
    ['#949ea2', '#1F2329'],
    ['#93817a', '#202126'],
    ['#7e5738', '#1A1715'],
    ['#9d5b0f', '#1B1710'],
    ['#76450f', '#17140E'],
    ['#ab6306', '#1C180E'],
    ['#bbb1a8', '#23262D'],
    ['#d1c7b6', '#262A32'],
    ['#ffe7c7', '#1E293B'],
    ['#f7d5a4', '#172033'],
    ['#e8c47c', '#131B2E'],
    ['#d8b76c', '#0F172A'],
    ['#c19356', '#0C1322'],
    ['#ad7e45', '#080E1A'],
    ['#dbccaf', '#060A14'],
];

const ACCENTS: Array<[string, string]> = [
    ['#088575', '#0D4F49'],
    ['#098375', '#0B4A45'],
    ['#045963', '#0B2F38'],
    ['#026666', '#0A3A3A'],
    ['#004649', '#03282B'],
    ['#cae3e1', '#26414A'],
    ['#ffcf00', '#FBBF24'],
    ['#fdb63d', '#A77A24'],
    ['#f5aa2e', '#8A5A14'],
    ['#ffbf00', '#F59E0B'],
];

const WALL_DAY = '#ffffff';
const WALL_NIGHT = '#4a5d75';

const HILLS_VARIANTS: Array<[string, string]> = [
    ['transform="matrix(1, 0, 0, 0.62, 0, 142.5)"', 'transform="matrix(1, 0, 0, 0.45, 0, 223.2)"'],
    ['transform="matrix(1, 0, 0, 0.72, 0, 105.4)"', 'transform="matrix(1, 0, 0, 0.45, 0, 209.1)"'],
    ['transform="matrix(0.452486, 0, 0, 0.28, 0, 70)"', 'transform="matrix(0.452486, 0, 0, 0.22, 0, 155)"'],
];

const WHITE_RECT_RE = /<rect\b[^>]*fill="#fff"[^>]*\/>/g;

const DARK_POINTS: Array<[number, number]> = [
    [6, 0],
    [0, 0.1],
    [-3, 0.28],
    [-6, 0.55],
    [-12, 0.9],
    [-18, 1],
];

function getDarkMix(alt: number): number {
    const p = DARK_POINTS;
    if (alt >= p[0][0]) return p[0][1];
    if (alt <= p[p.length - 1][0]) return p[p.length - 1][1];
    for (let i = 0; i < p.length - 1; i++) {
        const [a1, v1] = p[i];
        const [a2, v2] = p[i + 1];
        if (alt <= a1 && alt >= a2) {
            return lerp(v1, v2, (a1 - alt) / (a1 - a2));
        }
    }
    return 1;
}

function buildAtmosphericSvgLayers(
    weather: CurrentWeather | null,
    alt: number,
    viewBoxY: number = -80
): string {
    if (!weather) return '';

    const W = getTimeWeights(alt);
    const effectiveCloud = getEffectiveCloudCover(weather);
    const low = weather.cloudCoverLowPct ?? 0;
    const mid = weather.cloudCoverMidPct ?? 0;
    const high = weather.cloudCoverHighPct ?? 0;

    let elements = '';

    const cloudHighlight = mixByWeights(W, '#ffffff', '#fed7aa', '#475569');
    const cloudSunRim = mixByWeights(W, '#ffffff', '#fef08a', '#64748b');
    const cloudMid = mixByWeights(W, '#f1f5f9', '#f3d6c4', '#334155');
    const cloudBase = mixByWeights(W, '#cbd5e1', '#a58a92', '#0f172a');
    const deckColor = mixByWeights(W, '#e2e8f0', '#dccfd0', '#1e293b');
    const deckShade = mixByWeights(W, '#bcc7d6', '#b3a2aa', '#090d16');

    // Cirrus
    if (high > 15 || (effectiveCloud >= 12 && effectiveCloud < 55)) {
        const opHigh = Math.min(0.35, Math.max(0.08, ((Math.max(high, effectiveCloud * 0.6) - 8) / 100) * 0.40)).toFixed(2);
        const cirrusColor = mixByWeights(W, '#ffffff', '#fca5a5', '#64748b');
        const yC1 = Math.round(viewBoxY + 32);
        const yC2 = Math.round(viewBoxY + 48);

        elements +=
            `<g opacity="${opHigh}">` +
            `<path d="M-50,${yC1} C180,${yC1 - 8} 420,${yC1 + 4} 680,${yC1 - 4} C940,${yC1 - 10} 1220,${yC1 + 2} 1520,${yC1 - 6} L1520,${yC1 + 16} C1200,${yC1 + 24} 920,${yC1 + 10} 680,${yC1 + 14} C440,${yC1 + 18} 180,${yC1 + 8} -50,${yC1 + 16} Z" fill="${cirrusColor}"/>` +
            `<path d="M120,${yC2} C380,${yC2 - 8} 680,${yC2 + 4} 940,${yC2 - 2} C1200,${yC2 - 8} 1380,${yC2 + 4} 1550,${yC2 - 4} L1550,${yC2 + 18} C1350,${yC2 + 24} 1120,${yC2 + 14} 920,${yC2 + 18} C680,${yC2 + 22} 380,${yC2 + 12} 120,${yC2 + 20} Z" fill="${cirrusColor}" opacity="0.6"/>` +
            `</g>`;
    }

    // Altocumulus
    if (mid > 15 || (effectiveCloud >= 26 && mid >= 10)) {
        const midFactor = smoothstep(10, 75, mid > 0 ? mid : effectiveCloud * 0.55);
        const opMid = (0.08 + midFactor * 0.40).toFixed(2);
        const altoColor = mixByWeights(W, '#f8fafc', '#fed7aa', '#475569');
        const altoShade = mixByWeights(W, '#e2e8f0', '#ea580c', '#1e293b');
        const yA1 = Math.round(Math.min(30, viewBoxY * 0.45 + 15));
        const yA2 = yA1 + 22;

        elements +=
            `<g id="wa-altocumulus" opacity="${opMid}">` +
            `<path d="M-50,${yA1} C160,${yA1 - 8} 380,${yA1 + 6} 620,${yA1 - 2} C860,${yA1 - 10} 1120,${yA1 + 4} 1360,${yA1 - 4} C1440,${yA1 - 6} 1480,${yA1 - 3} 1520,${yA1 - 4} L1520,${yA1 + 20} C1320,${yA1 + 26} 1080,${yA1 + 16} 840,${yA1 + 22} C600,${yA1 + 28} 360,${yA1 + 18} 140,${yA1 + 24} C40,${yA1 + 27} -20,${yA1 + 25} -50,${yA1 + 23} Z" fill="${altoColor}"/>` +
            `<path d="M-50,${yA2} C180,${yA2 - 6} 420,${yA2 + 6} 680,${yA2 - 2} C940,${yA2 - 10} 1180,${yA2 + 4} 1420,${yA2 - 4} C1480,${yA2 - 6} 1500,${yA2 - 4} 1520,${yA2 - 5} L1520,${yA2 + 22} C1280,${yA2 + 28} 1020,${yA2 + 18} 780,${yA2 + 24} C520,${yA2 + 30} 260,${yA2 + 20} 60,${yA2 + 26} C10,${yA2 + 27} -30,${yA2 + 26} -50,${yA2 + 24} Z" fill="${altoShade}" opacity="0.65"/>` +
            `</g>`;
    }

    // Couverture stratocumulus continue
    if (effectiveCloud >= 50) {
        const deckFactor = Math.min(1.0, (effectiveCloud - 45) / 55);
        const deckOp1 = (0.35 + deckFactor * 0.40).toFixed(2);
        const deckOp2 = (0.15 + deckFactor * 0.22).toFixed(2);
        const deckOp3 = (0.20 + deckFactor * 0.32).toFixed(2);
        const deckOp4 = (0.10 + deckFactor * 0.18).toFixed(2);

        const zenithDeck = viewBoxY < 48
            ? `<path d="M-50,${viewBoxY - 20} L 1520,${viewBoxY - 20} L 1520,70 C 1280,54 1020,38 750,48 C 480,58 220,38 -50,65 Z" fill="${deckColor}" opacity="${deckOp1}"/>`
            : '';

        const fade = (id: string, color: string) =>
            `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">` +
            `<stop offset="0" stop-color="${color}" stop-opacity="0"/>` +
            `<stop offset="0.5" stop-color="${color}" stop-opacity="1"/>` +
            `<stop offset="1" stop-color="${color}" stop-opacity="0"/>` +
            `</linearGradient>`;

        elements +=
            `<defs>${fade('wa-deck-light', deckColor)}${fade('wa-deck-shade', deckShade)}</defs>` +
            `<g id="wa-overcast-deck">` +
            zenithDeck +
            `<path d="M-50,65 C 220,38 480,58 750,48 C 1020,38 1280,54 1520,48 L 1520,118 C 1200,132 850,112 550,120 C 280,126 80,116 -50,122 Z" fill="url(#wa-deck-light)" opacity="${deckOp1}"/>` +
            `<path d="M-50,110 C 280,88 620,112 900,98 C 1180,86 1380,108 1520,102 L 1520,165 C 1120,180 720,160 420,172 C 180,180 50,165 -50,170 Z" fill="url(#wa-deck-shade)" opacity="${deckOp2}"/>` +
            `<path d="M-50,158 C 240,140 580,164 880,150 C 1160,138 1360,160 1520,152 L 1520,225 C 1160,238 780,218 460,230 C 200,238 60,225 -50,228 Z" fill="url(#wa-deck-light)" opacity="${deckOp3}"/>` +
            `<path d="M-50,215 C 260,198 620,220 920,208 C 1200,196 1380,218 1520,212 L 1520,310 C 1180,325 820,305 480,318 C 220,326 70,312 -50,316 Z" fill="url(#wa-deck-shade)" opacity="${deckOp4}"/>` +
            `</g>`;
    }

    return elements;
}

const SKY_RECT_RE =
    /<rect\b(?=[^>]*\bwidth="1470")(?=[^>]*\bheight="500")(?=[^>]*fill="#fbd7b2")[^>]*\/>/i;
const COLOR_RE =
    /#(?:fbd7b2|eebe8b|b9864f|ad6e2e|a36325|088575|098375|045963|026666|ffcf00|fdb63d|f5aa2e|ffbf00|004649|cae3e1|f1c774|f4c764|e8b25d|e4ae57|eed89e|ddc997|c29676|86705c|91624c|b99a7e|964f35|a99fa1|949ea2|93817a|7e5738|9d5b0f|76450f|ab6306|bbb1a8|d1c7b6|a6d5d4|284e19|505919|2d6424|2b551e|214b1c|1d3a14|6a7933|59652a|285422|2f5b1d|6fb03e|305f21|375121|4e5925|5e4c13|ffe7c7|f7d5a4|e8c47c|d8b76c|c19356|ad7e45|dbccaf|354266|1f2e48|2c3b5d|1b2741|a57059|c9876b|fcd191|fff6e7|f4ebd4|f4e2d6|fbc772|f5a566|a7daef|a5d8e2|88cee0|98d5ed)\b/gi;
const PATH_RE = /<path\b[^>]*\/>/g;
const STAR_D_RE =
    /\bd="M-?[\d.]+,-?[\d.]+c(?:0,(?:\.52|1\.4|1\.16)|\.23-\.05|\.38-\.08)/;
const MOSQUE_GROUP_RE =
    /(<g\b[^>]*\bid="wa-mosque"[^>]*\btransform="matrix\()([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)(\)")/;

function placeMosque(xml: string, lat: number, yTop: number): string {
    return xml.replace(MOSQUE_GROUP_RE, (_m, pre, a, _b, _c, _d, e, _f, post) => {
        const originalRight = parseFloat(a) * MOSQUE_LOCAL.right + parseFloat(e);
        const L = mosqueLayout(lat, originalRight, yTop);
        const sc = L.scale.toFixed(3);
        return `${pre}${sc}, 0, 0, ${sc}, ${L.tx.toFixed(1)}, ${L.ty.toFixed(1)}${post}`;
    });
}

function recolor(
    xml: string,
    sky: SkyPalette,
    darkMix: number,
    weather: CurrentWeather | null,
    alt: number,
    bodiesSvg: string,
    viewBoxY: number = -175,
    viewBoxHeight: number = 675,
    lat: number = DEFAULT_LOCATION.lat
): string {
    const atmosphericSvg = buildAtmosphericSvgLayers(weather, alt, viewBoxY);

    const gradient =
        `<defs><linearGradient id="wa-sky" x1="0" y1="0" x2="0" y2="1">` +
        `<stop offset="0" stop-color="${sky.top}"/>` +
        `<stop offset="0.5" stop-color="${sky.mid}"/>` +
        `<stop offset="0.75" stop-color="${sky.bot}"/>` +
        `<stop offset="1" stop-color="${sky.bot}"/>` +
        `</linearGradient></defs>` +
        `<rect x="0" y="${viewBoxY - 20}" width="1470" height="${viewBoxHeight + 40}" fill="url(#wa-sky)"/>` +
        `<g id="wa-sky-bodies" data-y-top="${skyTopForViewBox(viewBoxY)}">${bodiesSvg}</g>` +
        atmosphericSvg;

    let out = xml.replace(SKY_RECT_RE, gradient);
    out = out.replace(/viewBox="[^"]*"/, `viewBox="0 ${viewBoxY} 1470 ${viewBoxHeight}" preserveAspectRatio="xMidYMid meet" width="100%" height="100%"`);
    out = out.replace(/<clipPath\b[^>]*>[\s\S]*?<\/clipPath>/gi, '');
    out = out.replace(/\s*clip-path="[^"]*"/gi, '');
    out = placeMosque(out, lat, skyTopForViewBox(viewBoxY));

    for (const [orig, next] of HILLS_VARIANTS) {
        if (out.includes(orig)) {
            out = out.replace(orig, next);
            break;
        }
    }

    const cloudTotal = getEffectiveCloudCover(weather);
    const diffuseSandTint = '#d4bfa8';
    const overcastDampen =
        Math.max(0, Math.min(0.22, ((cloudTotal - 45) / 55) * 0.22)) * smoothstep(NIGHT_ALT, 2, alt);

    const map: Record<string, string> = {};
    for (const [day, night] of LANDSCAPE) {
        let base = lerpHex(day, night, darkMix);
        if (overcastDampen > 0) {
            base = lerpHex(base, diffuseSandTint, overcastDampen);
        }
        map[day] = base;
    }
    for (const [day, night] of ACCENTS) map[day] = lerpHex(day, night, darkMix);
    out = out.replace(COLOR_RE, (m) => map[m.toLowerCase()] ?? m);

    const wallColor = lerpHex(WALL_DAY, WALL_NIGHT, darkMix);
    out = out.replace(PATH_RE, (el) => {
        if (!el.includes('fill="#fff"')) return el;
        if (STAR_D_RE.test(el)) return '';
        return el.replace('fill="#fff"', `fill="${wallColor}"`);
    });
    out = out.replace(WHITE_RECT_RE, (el) => el.replace('fill="#fff"', `fill="${wallColor}"`));
    out = out.replace(/<\?xml[\s\S]*?\?>/gi, '').trim();
    return out;
}

export function computeDynamicBannerState(
    lightXml: string,
    now: Date,
    lat?: number,
    lon?: number,
    weather?: CurrentWeather | null,
    testAltitude?: number | null,
    viewBoxY: number = -175,
    viewBoxHeight: number = 675
) {
    let altitude: number;
    const effLat = lat !== undefined ? lat : DEFAULT_LOCATION.lat;
    const effLon = lon !== undefined ? lon : DEFAULT_LOCATION.lon;

    if (testAltitude !== null && testAltitude !== undefined) {
        altitude = testAltitude;
    } else {
        altitude = getApparentAltitude(
            getSunAltitude(now, effLat, effLon),
            weather?.surfacePressureHpa ?? DEFAULT_ATMOSPHERE.pressureHpa,
            weather?.tempC ?? DEFAULT_ATMOSPHERE.tempC
        );
    }

    const altKey = Math.round(altitude * 4) / 4;

    const extinction = calculateAtmosphericExtinction(
        altKey,
        weather?.aerosolOpticalDepth ?? DEFAULT_ATMOSPHERE.aerosolOpticalDepth,
        weather?.dustUgM3 ?? DEFAULT_ATMOSPHERE.dustUgM3
    );

    const sky = getSkyPalette(altKey, weather, extinction.sunsetWarmthFactor);
    let darkMix = getDarkMix(altKey);
    const night = altitude <= NIGHT_ALT;

    if (altKey < 0) {
        try {
            const obs = new Astronomy.Observer(effLat, effLon, 0);
            const mEq = Astronomy.Equator(Astronomy.Body.Moon, now, obs, true, true);
            const mHor = Astronomy.Horizon(now, obs, mEq.ra, mEq.dec, 'normal');
            const moonView = getMoonView(now, effLat, effLon);
            if (isMoonUp(mHor.altitude, mEq.dist) && moonView.fraction > 0.5) {
                const moonClarity =
                    (moonView.fraction - 0.5) *
                    0.25 *
                    Math.sin(Math.max(0, mHor.altitude) * (Math.PI / 180));
                const moonWeight = clamp01(-altKey / 6);
                darkMix = Math.max(0, darkMix - moonClarity * darkMix * moonWeight);
            }
        } catch { }
    }

    const skyLuminance = getHexLuminance(sky.top);
    const effCloud = weather ? getEffectiveCloudCover(weather) : 0;
    let logoBg = sky.top;
    if (effCloud >= 50 && altitude >= DAY_ALT) {
        const deckFactor = Math.min(1, (effCloud - 45) / 55);
        logoBg = lerpHex(sky.top, '#e2e8f0', 0.35 + deckFactor * 0.40);
    }

    const LOGO_CREAM_LUM = getHexLuminance('#F2E7D2');
    const LOGO_PETROL_LUM = getHexLuminance('#00798E');
    const bgLum = getHexLuminance(logoBg);
    const contrastCream = (LOGO_CREAM_LUM + 0.05) / (bgLum + 0.05);
    const contrastPetrol = (bgLum + 0.05) / (LOGO_PETROL_LUM + 0.05);
    const logoVariant: 'cream' | 'petrol' = contrastPetrol > contrastCream ? 'petrol' : 'cream';
    const isSkyDark = skyLuminance < 0.45;

    let phase: BannerCyclePhase;
    let textPrimary: string;
    let textSecondary: string;
    let logoColor: string;
    let badgeBg: string;
    let badgeBorder: string;
    let badgeText: string;
    let badgeIcon: string;

    if (altitude >= DAY_ALT) {
        phase = 'day';
        textPrimary = '#F2E7D2';
        textSecondary = '#E5C478';
        logoColor = '#F2E7D2';
        badgeBg = 'rgba(255, 255, 255, 0.16)';
        badgeBorder = 'rgba(229, 196, 120, 0.45)';
        badgeText = '#F2E7D2';
        badgeIcon = '#E5C478';
    } else if (altitude > NIGHT_ALT) {
        phase = 'twilight';
        textPrimary = '#FFF7ED';
        textSecondary = '#F8E8AC';
        logoColor = '#FFF7ED';
        badgeBg = 'rgba(255, 255, 255, 0.16)';
        badgeBorder = 'rgba(248, 232, 172, 0.50)';
        badgeText = '#FFF7ED';
        badgeIcon = '#F8E8AC';
    } else {
        phase = 'night';
        textPrimary = '#F2E7D2';
        textSecondary = '#CFAE68';
        logoColor = '#F2E7D2';
        badgeBg = 'rgba(207, 174, 104, 0.15)';
        badgeBorder = 'rgba(207, 174, 104, 0.42)';
        badgeText = '#F2E7D2';
        badgeIcon = '#CFAE68';
    }

    let bodiesSvg = '';
    const isBannerRain = (weather?.conditionCode ?? 800) >= 200 && (weather?.conditionCode ?? 800) < 600;

    try {
        bodiesSvg = buildSkyBodiesSvg(computeSkyBodies(now, effLat, effLon, skyTopForViewBox(viewBoxY)), {
            sunAlt: altitude,
            cloudCoverPct: getEffectiveCloudCover(weather),
            warmth: extinction.sunsetWarmthFactor,
            isRain: isBannerRain,
            conditionCode: weather?.conditionCode,
            dustUgM3: weather?.dustUgM3,
            aerosolOpticalDepth: weather?.aerosolOpticalDepth,
            visibilityM: weather?.visibilityM,
        });
    } catch { }

    return {
        xml: recolor(lightXml, sky, darkMix, weather ?? null, altKey, bodiesSvg, viewBoxY, viewBoxHeight, effLat),
        isNight: night,
        skyTop: sky.top,
        altitude,
        cycleTheme: {
            phase,
            textPrimary,
            textSecondary,
            isNight: night,
            skyTop: sky.top,
            isSkyDark,
            logoColor,
            logoVariant,
            badgeBg,
            badgeBorder,
            badgeText,
            badgeIcon,
        },
    };
}

// ─── Horaires astronomiques du jour ─────────────────────────────────────────

export interface DayTimes {
    /** Lever astronomique du soleil (heure locale ISO, null si circumpolaire) */
    sunRise: Date | null;
    /** Coucher du soleil */
    sunSet: Date | null;
    /** Aube civile (soleil à -6°) */
    civilDawn: Date | null;
    /** Crépuscule civil */
    civilDusk: Date | null;
    /** Aube nautique (soleil à -12°) */
    nauticalDawn: Date | null;
    /** Crépuscule nautique */
    nauticalDusk: Date | null;
    /** Aube astronomique (soleil à -18°) */
    astronomicalDawn: Date | null;
    /** Crépuscule astronomique */
    astronomicalDusk: Date | null;
    /** Zénith solaire */
    solarNoon: Date | null;
    /** Lever de lune */
    moonRise: Date | null;
    /** Coucher de lune */
    moonSet: Date | null;
    /** Zénith lunaire (transit méridien) */
    moonTransit: Date | null;
    /** Durée du jour en minutes */
    dayLengthMin: number;
}

// +1 = lever (rise), -1 = coucher (set) — API astronomy-engine v2
function trySearchRise(
    body: Astronomy.Body,
    direction: 1 | -1,
    date: Date,
    obs: Astronomy.Observer,
): Date | null {
    try {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const result = Astronomy.SearchRiseSet(body, obs, direction, startOfDay, 1, 0);
        return result ? result.date : null;
    } catch {
        return null;
    }
}

function trySearchHourAngle(
    body: Astronomy.Body,
    date: Date,
    obs: Astronomy.Observer,
): Date | null {
    try {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const result = Astronomy.SearchHourAngle(body, obs, 0, startOfDay, 1);
        return result ? result.time.date : null;
    } catch {
        return null;
    }
}

function trySearchAltitude(
    body: Astronomy.Body,
    direction: 1 | -1,
    date: Date,
    obs: Astronomy.Observer,
    altitudeDeg: number,
): Date | null {
    try {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const result = Astronomy.SearchAltitude(body, obs, direction, startOfDay, 1, altitudeDeg);
        return result ? result.date : null;
    } catch {
        return null;
    }
}

export function computeDayTimes(date: Date, lat: number, lon: number): DayTimes {
    const obs = new Astronomy.Observer(lat, lon, 0);

    const sunRise = trySearchRise(Astronomy.Body.Sun, +1, date, obs);
    const sunSet = trySearchRise(Astronomy.Body.Sun, -1, date, obs);
    const solarNoon = trySearchHourAngle(Astronomy.Body.Sun, date, obs);

    // Aube/crépuscule civil : soleil à -6°
    const civilDawn = trySearchAltitude(Astronomy.Body.Sun, +1, date, obs, -6);
    const civilDusk = trySearchAltitude(Astronomy.Body.Sun, -1, date, obs, -6);

    // Aube/crépuscule nautique : soleil à -12°
    const nauticalDawn = trySearchAltitude(Astronomy.Body.Sun, +1, date, obs, -12);
    const nauticalDusk = trySearchAltitude(Astronomy.Body.Sun, -1, date, obs, -12);

    // Aube/crépuscule astronomique : soleil à -18°
    const astronomicalDawn = trySearchAltitude(Astronomy.Body.Sun, +1, date, obs, -18);
    const astronomicalDusk = trySearchAltitude(Astronomy.Body.Sun, -1, date, obs, -18);

    const moonRise = trySearchRise(Astronomy.Body.Moon, +1, date, obs);
    const moonSet = trySearchRise(Astronomy.Body.Moon, -1, date, obs);
    const moonTransit = trySearchHourAngle(Astronomy.Body.Moon, date, obs);

    const dayLengthMin =
        sunRise && sunSet
            ? Math.round((sunSet.getTime() - sunRise.getTime()) / 60000)
            : 0;

    return {
        sunRise,
        sunSet,
        civilDawn,
        civilDusk,
        nauticalDawn,
        nauticalDusk,
        astronomicalDawn,
        astronomicalDusk,
        solarNoon,
        moonRise,
        moonSet,
        moonTransit,
        dayLengthMin,
    };
}
