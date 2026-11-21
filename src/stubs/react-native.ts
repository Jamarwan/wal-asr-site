// Remplace 'react-native' pour le code de l'application importé tel quel dans le site (calculs + moteur de bannière).
// Seules les API réellement appelées hors rendu natif sont fournies.
const noop = (..._a: unknown[]) => {};
const sub = (..._a: unknown[]) => ({ remove: noop });
const win = (..._a: unknown[]) => ({ width: typeof window !== 'undefined' ? window.innerWidth : 390, height: typeof window !== 'undefined' ? window.innerHeight : 800, scale: 1, fontScale: 1 });

export const Dimensions = { get: win, addEventListener: sub };
export const StyleSheet = { create: <T,>(s: T) => s, flatten: (s: unknown) => s, absoluteFill: {}, absoluteFillObject: {}, hairlineWidth: 1 };
export const Platform = { OS: 'web', Version: 0, select: (o: Record<string, unknown>) => o.web ?? o.default };
export const AppState = { currentState: 'active', addEventListener: sub };
export const NativeModules: Record<string, unknown> = {};
export class NativeEventEmitter { addListener = sub; removeAllListeners = noop; }
export const Appearance = { getColorScheme: () => 'light', addChangeListener: sub };
export const Linking = { openURL: async (u: string) => { if (typeof window !== 'undefined') window.open(u, '_blank', 'noopener'); }, canOpenURL: async () => true };
export const Alert = { alert: (_t: string, m?: string) => { if (typeof window !== 'undefined') window.alert(m ?? _t); } };
export const View: any = 'div';
export const Text: any = 'span';
export const Image: any = 'img';
export type ViewStyle = any;
export type StyleProp<T> = any;
export type LayoutChangeEvent = any;
export type AppStateStatus = string;
export default { Dimensions, StyleSheet, Platform, AppState, NativeModules, Appearance, Linking, Alert };
