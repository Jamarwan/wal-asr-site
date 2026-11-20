'use client';
import { useCallback, useEffect, useState } from 'react';

/** État persistant dans localStorage (lecture après montage pour éviter tout écart d'hydratation). */
export function usePersistentState<T>(key: string, initial: T): [T, (v: T) => void, boolean] {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) setValue(JSON.parse(raw) as T);
    } catch { /* stockage indisponible */ }
    setReady(true);
  }, [key]);
  const set = useCallback((v: T) => {
    setValue(v);
    try { window.localStorage.setItem(key, JSON.stringify(v)); } catch { /* quota */ }
  }, [key]);
  return [value, set, ready];
}
