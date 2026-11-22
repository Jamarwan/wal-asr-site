'use client';
import { useEffect, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { applyMode, readMode, type ThemeMode } from '@/lib/theme';

const L = {
  fr: { label: 'Thème', auto: 'Auto', light: 'Clair', dark: 'Sombre' },
  en: { label: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark' },
  ar: { label: 'السمة', auto: 'تلقائي', light: 'فاتح', dark: 'داكن' },
} as const;
const ICON: Record<ThemeMode, string> = { auto: '◐', light: '☀', dark: '☾' };
const NEXT: Record<ThemeMode, ThemeMode> = { auto: 'light', light: 'dark', dark: 'auto' };

export default function ThemeToggle({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<ThemeMode>('auto');
  // À chaque montage (changement de langue compris) : relit le choix et réapplique le thème sur <html>.
  useEffect(() => {
    const m = readMode();
    setMode(m);
    applyMode(m);
  }, []);
  // En mode auto, suit les changements du système.
  useEffect(() => {
    if (mode !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = () => applyMode('auto');
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [mode]);
  const t = L[locale];
  return (
    <button
      type="button"
      className="theme-btn"
      title={`${t.label} : ${t[mode]}`}
      aria-label={`${t.label} : ${t[mode]}`}
      onClick={(e) => { e.stopPropagation(); const n = NEXT[mode]; applyMode(n); setMode(n); }}
    >
      <span className="theme-ico" aria-hidden>{ICON[mode]}</span>
      <span>{t[mode]}</span>
    </button>
  );
}
