// Textes FR / EN / AR de l'alerte « heure de la prière » (fenêtre + 2 bips) du tableau de bord.
import type { Locale } from './config';

export interface PrayerAlertTxt {
  toggle: string;
  toggleOn: string;
  toggleHintOn: string;
  toggleHintOff: string;
  kicker: string;
  title: (prayer: string) => string;
  close: string;
  note: string;
}

export const PRAYER_ALERT_TXT: Record<Locale, PrayerAlertTxt> = {
  fr: {
    toggle: 'Alerte de prière',
    toggleOn: 'Alerte activée',
    toggleHintOn: 'Désactiver l’alerte de prière',
    toggleHintOff: 'Activer l’alerte de prière (fenêtre et 2 bips)',
    kicker: 'Heure de la prière',
    title: (p) => `Il est l’heure de ${p}`,
    close: 'Fermer',
    note: 'Fonctionne tant que cette page reste ouverte.',
  },
  en: {
    toggle: 'Prayer alert',
    toggleOn: 'Alert on',
    toggleHintOn: 'Turn off the prayer alert',
    toggleHintOff: 'Turn on the prayer alert (pop-up and 2 beeps)',
    kicker: 'Prayer time',
    title: (p) => `It is time for ${p}`,
    close: 'Close',
    note: 'Works while this page stays open.',
  },
  ar: {
    toggle: 'تنبيه الصلاة',
    toggleOn: 'التنبيه مفعّل',
    toggleHintOn: 'إيقاف تنبيه الصلاة',
    toggleHintOff: 'تفعيل تنبيه الصلاة (نافذة وصوتان قصيران)',
    kicker: 'وقت الصلاة',
    title: (p) => `حان وقت صلاة ${p}`,
    close: 'إغلاق',
    note: 'يعمل ما دامت هذه الصفحة مفتوحة.',
  },
};
