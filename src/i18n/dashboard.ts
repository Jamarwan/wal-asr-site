import type { Locale } from './config';

export interface DashDict {
  navAbout: string;
  autoNote: string;
  placeLabel: string; change: string; settings: string; close: string;
  unit: string; method: string; madhab: string; madhabShafi: string; madhabHanafi: string; landscape: string;
  nextPrayer: string; in: string; elapsed: string;
  prayersTitle: string; qibla: string; qiblaUnit: string; jumuah: string;
  weatherTitle: string; feelsLike: string; humidity: string; wind: string; pressure: string; rain: string; visibility: string; clouds: string;
  weatherLoading: string; weatherUnavailable: string; kmh: string;
  skyTitle: string; sunrise: string; sunset: string; moonrise: string; moonset: string; sunAlt: string;
  moon: string; illuminated: string; waxing: string; waning: string;
  phases: { new: string; waxingCrescent: string; firstQuarter: string; waxingGibbous: string; full: string; waningGibbous: string; lastQuarter: string; waningCrescent: string };
  dateTitle: string; gregorian: string; hijri: string;
  soon: string;
  prayerNames: { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string };
}

const fr: DashDict = {
  navAbout: 'Présentation',
  autoNote: 'Réglé automatiquement pour ce lieu :',
  placeLabel: 'Lieu', change: 'Changer', settings: 'Réglages', close: 'Fermer',
  unit: 'Température', method: 'Méthode de calcul', madhab: 'Asr', madhabShafi: 'Standard (Chafi’i, Maliki, Hanbali)', madhabHanafi: 'Hanafite', landscape: 'Paysage',
  nextPrayer: 'Prochaine prière', in: 'à', elapsed: 'écoulé',
  prayersTitle: 'Horaires de prière', qibla: 'Qibla', qiblaUnit: '° depuis le nord vrai', jumuah: 'Joumou’a',
  weatherTitle: 'Météo', feelsLike: 'Ressenti', humidity: 'Humidité', wind: 'Vent', pressure: 'Pression', rain: 'Probabilité de pluie', visibility: 'Visibilité', clouds: 'Nuages',
  weatherLoading: 'Chargement de la météo…', weatherUnavailable: 'Météo indisponible.', kmh: 'km/h',
  skyTitle: 'Soleil et Lune', sunrise: 'Lever du Soleil', sunset: 'Coucher du Soleil', moonrise: 'Lever de la Lune', moonset: 'Coucher de la Lune', sunAlt: 'Hauteur du Soleil',
  moon: 'Lune', illuminated: 'Éclairée', waxing: 'croissante', waning: 'décroissante',
  phases: { new: 'Nouvelle lune', waxingCrescent: 'Premier croissant', firstQuarter: 'Premier quartier', waxingGibbous: 'Gibbeuse croissante', full: 'Pleine lune', waningGibbous: 'Gibbeuse décroissante', lastQuarter: 'Dernier quartier', waningCrescent: 'Dernier croissant' },
  dateTitle: 'Date', gregorian: 'Grégorien', hijri: 'Hégirien',
  soon: 'Bientôt : onglets Prières, Éphéméride, Lune, Qibla et Zakat.',
  prayerNames: { fajr: 'Fajr', sunrise: 'Chourouq', dhuhr: 'Dhouhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Icha' },
};

const en: DashDict = {
  navAbout: 'About',
  autoNote: 'Set automatically for this place:',
  placeLabel: 'Place', change: 'Change', settings: 'Settings', close: 'Close',
  unit: 'Temperature', method: 'Calculation method', madhab: 'Asr', madhabShafi: 'Standard (Shafi’i, Maliki, Hanbali)', madhabHanafi: 'Hanafi', landscape: 'Landscape',
  nextPrayer: 'Next prayer', in: 'at', elapsed: 'elapsed',
  prayersTitle: 'Prayer times', qibla: 'Qibla', qiblaUnit: '° from true north', jumuah: 'Jumu’ah',
  weatherTitle: 'Weather', feelsLike: 'Feels like', humidity: 'Humidity', wind: 'Wind', pressure: 'Pressure', rain: 'Chance of rain', visibility: 'Visibility', clouds: 'Clouds',
  weatherLoading: 'Loading weather…', weatherUnavailable: 'Weather unavailable.', kmh: 'km/h',
  skyTitle: 'Sun and Moon', sunrise: 'Sunrise', sunset: 'Sunset', moonrise: 'Moonrise', moonset: 'Moonset', sunAlt: 'Sun altitude',
  moon: 'Moon', illuminated: 'Illuminated', waxing: 'waxing', waning: 'waning',
  phases: { new: 'New moon', waxingCrescent: 'Waxing crescent', firstQuarter: 'First quarter', waxingGibbous: 'Waxing gibbous', full: 'Full moon', waningGibbous: 'Waning gibbous', lastQuarter: 'Last quarter', waningCrescent: 'Waning crescent' },
  dateTitle: 'Date', gregorian: 'Gregorian', hijri: 'Hijri',
  soon: 'Coming soon: Prayers, Ephemeris, Moon, Qibla and Zakat tabs.',
  prayerNames: { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' },
};

const ar: DashDict = {
  navAbout: 'تعريف',
  autoNote: 'تم الضبط تلقائياً لهذا المكان:',
  placeLabel: 'المكان', change: 'تغيير', settings: 'الإعدادات', close: 'إغلاق',
  unit: 'درجة الحرارة', method: 'طريقة الحساب', madhab: 'العصر', madhabShafi: 'القياسي (الشافعي والمالكي والحنبلي)', madhabHanafi: 'الحنفي', landscape: 'المشهد',
  nextPrayer: 'الصلاة القادمة', in: 'عند', elapsed: 'مضى',
  prayersTitle: 'مواقيت الصلاة', qibla: 'القبلة', qiblaUnit: '° من الشمال الحقيقي', jumuah: 'الجمعة',
  weatherTitle: 'الطقس', feelsLike: 'المحسوسة', humidity: 'الرطوبة', wind: 'الرياح', pressure: 'الضغط', rain: 'احتمال المطر', visibility: 'مدى الرؤية', clouds: 'الغيوم',
  weatherLoading: 'جارٍ تحميل الطقس…', weatherUnavailable: 'الطقس غير متاح.', kmh: 'كم/س',
  skyTitle: 'الشمس والقمر', sunrise: 'شروق الشمس', sunset: 'غروب الشمس', moonrise: 'طلوع القمر', moonset: 'غروب القمر', sunAlt: 'ارتفاع الشمس',
  moon: 'القمر', illuminated: 'المضاء', waxing: 'متزايد', waning: 'متناقص',
  phases: { new: 'المحاق', waxingCrescent: 'هلال متزايد', firstQuarter: 'التربيع الأول', waxingGibbous: 'أحدب متزايد', full: 'بدر', waningGibbous: 'أحدب متناقص', lastQuarter: 'التربيع الأخير', waningCrescent: 'هلال متناقص' },
  dateTitle: 'التاريخ', gregorian: 'الميلادي', hijri: 'الهجري',
  soon: 'قريباً: تبويبات الصلوات والأرصاد والقمر والقبلة والزكاة.',
  prayerNames: { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' },
};

const DICTS: Record<Locale, DashDict> = { fr, en, ar };
export const getDashDict = (l: Locale): DashDict => DICTS[l];
