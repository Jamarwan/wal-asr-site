// AsyncStorage de l'application -> localStorage du navigateur (mêmes clés, mêmes données JSON).
const ls = (): Storage | null => {
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
};
const AsyncStorage = {
  async getItem(k: string) { return ls()?.getItem(k) ?? null; },
  async setItem(k: string, v: string) { try { ls()?.setItem(k, v); } catch { /* quota */ } },
  async removeItem(k: string) { ls()?.removeItem(k); },
  async multiGet(keys: string[]) { return keys.map((k) => [k, ls()?.getItem(k) ?? null] as [string, string | null]); },
  async multiSet(pairs: [string, string][]) { pairs.forEach(([k, v]) => { try { ls()?.setItem(k, v); } catch { /* quota */ } }); },
  async multiRemove(keys: string[]) { keys.forEach((k) => ls()?.removeItem(k)); },
  async getAllKeys() { const s = ls(); return s ? Object.keys(s) : []; },
  async clear() { ls()?.clear(); },
};
export default AsyncStorage;
