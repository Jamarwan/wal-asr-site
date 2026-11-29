'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { getDashDict } from '@/i18n/dashboard';
import { PRAYER_ALERT_TXT } from '@/i18n/prayerAlert';
import { usePersistentState } from '@/lib/storage';
import type { Slot } from '@/lib/schedule';
import { LottieIcon, type AstroLottieName } from '@/components/LottieIcon';
import './prayer-alert.css';

interface Props {
  locale: Locale;
  /** Dernière prière commencée (issue du calendrier du tableau de bord) */
  prev: Slot | null;
  /** Horloge du tableau de bord (ms), mise à jour chaque seconde */
  now: number;
  placeName: string;
  /** Heure de `prev` déjà formatée pour le lieu */
  timeLabel: string;
  isDark: boolean;
}

const LOTTIES: Record<Slot['key'], AstroLottieName> = {
  fajr: 'sunrise', dhuhr: 'clear-day', asr: 'clear-day', maghrib: 'sunset', isha: 'clear-night',
};
const FRESH_MS = 90_000; // une alerte n'est donnée que si la prière a commencé il y a moins de 90 s (pas de rejeu au rechargement)
const AUTO_CLOSE_MS = 60_000;
const LAST_KEY = 'walasr.web.alert.last';

type Popup = { key: Slot['key']; timeLabel: string };

/** Alerte « heure de la prière » : fenêtre au style carte Wal-Asr et deux bips. Active seulement si le visiteur la met en marche. */
export default function PrayerAlert({ locale, prev, now, placeName, timeLabel, isDark }: Props) {
  const t = PRAYER_ALERT_TXT[locale];
  const names = getDashDict(locale).prayerNames;
  const [enabled, setEnabled] = usePersistentState<boolean>('walasr.web.alert', false);
  const [popup, setPopup] = useState<Popup | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const lastRef = useRef<string | null>(null);

  useEffect(() => {
    try { lastRef.current = window.localStorage.getItem(LAST_KEY); } catch { /* stockage indisponible */ }
  }, []);

  /** Crée ou réveille le contexte audio (les navigateurs exigent un geste de l'utilisateur au préalable). */
  const unlock = useCallback((): AudioContext | null => {
    try {
      if (!ctxRef.current) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        ctxRef.current = new AC();
      }
      if (ctxRef.current.state === 'suspended') void ctxRef.current.resume();
      return ctxRef.current;
    } catch {
      return null;
    }
  }, []);

  const beep = useCallback(() => {
    const ctx = unlock();
    if (!ctx) return;
    const start = ctx.currentTime + 0.03;
    [0, 0.34].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.4, start + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.24);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start + offset);
      osc.stop(start + offset + 0.26);
    });
  }, [unlock]);

  // Alerte activée au chargement de la page : le premier clic ou toucher réveille le son.
  useEffect(() => {
    if (!enabled) return;
    const wake = () => { unlock(); };
    window.addEventListener('pointerdown', wake, { once: true });
    return () => window.removeEventListener('pointerdown', wake);
  }, [enabled, unlock]);

  const prevKey = prev?.key;
  const prevAt = prev ? prev.at.getTime() : 0;
  useEffect(() => {
    if (!enabled || !prevKey || !prevAt) return;
    if (now < prevAt || now - prevAt > FRESH_MS) return;
    const id = `${prevKey}-${prevAt}`;
    if (lastRef.current === id) return;
    lastRef.current = id;
    try { window.localStorage.setItem(LAST_KEY, id); } catch { /* quota */ }
    setPopup({ key: prevKey, timeLabel });
    beep();
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && document.hidden) {
      try {
        new Notification(t.title(names[prevKey]), { body: `${timeLabel} · ${placeName}`, icon: '/brand/01_walasr.png', tag: id });
      } catch { /* notification indisponible */ }
    }
  }, [enabled, prevKey, prevAt, now, beep, timeLabel, placeName, names, t]);

  useEffect(() => {
    if (!popup) return;
    const timer = setTimeout(() => setPopup(null), AUTO_CLOSE_MS);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPopup(null); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(timer); window.removeEventListener('keydown', onKey); };
  }, [popup]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      beep(); // bips d'essai : ils confirment que le son fonctionne
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') void Notification.requestPermission();
    }
  };

  return (
    <>
      <button
        type="button"
        className={`btn btn-ghost dash-btn alert-toggle${enabled ? ' is-on' : ''}`}
        aria-pressed={enabled}
        title={enabled ? t.toggleHintOn : t.toggleHintOff}
        onClick={toggle}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        <span>{enabled ? t.toggleOn : t.toggle}</span>
      </button>

      {popup && (
        <div className="alert-pop-wrap">
          <div className="card gold alert-pop" role="alertdialog" aria-live="assertive" aria-label={t.title(names[popup.key])} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
            <div className="alert-pop-icon" aria-hidden="true"><LottieIcon name={LOTTIES[popup.key]} isDark={isDark} size={56} /></div>
            <div className="alert-pop-body">
              <p className="alert-pop-kicker">{t.kicker}</p>
              <h3>{t.title(names[popup.key])}</h3>
              <p className="alert-pop-meta"><span className="ltr">{popup.timeLabel}</span> · {placeName}</p>
            </div>
            <button type="button" className="btn btn-ghost dash-btn" onClick={() => setPopup(null)}>{t.close}</button>
          </div>
        </div>
      )}
    </>
  );
}
