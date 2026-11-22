// Textes de la page Zakat et de sa carte dans « Outils web ».
import type { Locale } from './config';

export const ZAKAT_PAGE = {
  fr: { title: 'Calculateur de Zakat al-Maal', lead: 'Même calcul que dans l’application : nissâb, hawl et taux de 2,5 %, avec les cours de l’or, de l’argent et des devises.', card: { t: 'Zakat al-Maal', d: 'Calculez votre zakat selon le nissâb, avec les cours en direct.' } },
  en: { title: 'Zakat al-Maal calculator', lead: 'The same calculation as in the app: nisab, hawl and the 2.5% rate, with live gold, silver and currency rates.', card: { t: 'Zakat al-Maal', d: 'Work out your zakat against the nisab, with live rates.' } },
  ar: { title: 'حاسبة زكاة المال', lead: 'الحساب نفسه في التطبيق: النصاب والحول ومعدل ٢٫٥٪، بأسعار الذهب والفضة والعملات الحالية.', card: { t: 'زكاة المال', d: 'احسب زكاتك وفق النصاب بأسعار حديثة.' } },
} as const satisfies Record<Locale, unknown>;
