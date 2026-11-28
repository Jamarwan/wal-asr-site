// Textes FR / EN / AR du panneau « Harmonisation des éphémérides et du Fiqh » (page Horaires de prière).
// Repris tels quels de l'application (AstronomyFiqhConcordanceCard). Chaque texte est une fonction du contexte de calcul.

export interface ConcAstro {
  riseHM: string; riseHMS: string; setHM: string; setHMS: string; transitHM: string; transitHMS: string;
  dawn18HM: string; dawn18HMS: string; dusk18HM: string; dusk18HMS: string; methodDawnHMS: string; methodDuskHMS: string;
}
export interface ConcPrayers { fajr: string; sunrise: string; dhuhr: string; asr: string; maghrib: string; isha: string }
export interface ConcCtx {
  num: (v: string | number) => string;
  astroTimes: ConcAstro;
  prayerTimes: ConcPrayers;
  methodDisplay: string;
  cityName: string;
  fajrAngle: number;
  ishaAngle: number;
  ishaInterval: number;
  isHanafi: boolean;
  dhuhrBufferMin: number;
}
export type ConcDynamicKey =
  | 'intro' | 'badge'
  | 's1Title' | 's1Card' | 's1PrayerLabel' | 's1Prayer18' | 's1PrayerOther'
  | 's2Title' | 's2Astro' | 's2Fiqh'
  | 's3Title' | 's3Card' | 's3PrayerLabel' | 's3Prayer'
  | 's4Title' | 's4Astro' | 's4Fiqh'
  | 's5Title' | 's5Card' | 's5PrayerLabel' | 's5PrayerInterval' | 's5Prayer18' | 's5PrayerOther'
  | 'rFajr18' | 'rFajrOther' | 'rDhuhrRule' | 'rIshaInterval' | 'rIshaOther';

export type ConcStaticKey =
  | 'cta' | 'header' | 'tableTitle' | 'collapse'
  | 's1CardLabel' | 's2AstroLabel' | 's2FiqhLabel' | 's3CardLabel' | 's4AstroLabel' | 's4FiqhLabel' | 's5CardLabel'
  | 'colEvent' | 'colAstro' | 'colPrayer' | 'colRule'
  | 'rFajr' | 'rSunrise' | 'rSunriseRule' | 'rDhuhr' | 'rAsr' | 'rAsrHanafi' | 'rAsrMajority' | 'rMaghrib' | 'rMaghribRule' | 'rIsha' | 'rIsha18';

export type ConcKey = ConcDynamicKey | ConcStaticKey;

export type ConcDict = Record<ConcDynamicKey, (c: ConcCtx) => string> & Record<ConcStaticKey, () => string>;

const CONC_FR: ConcDict = {
  cta: () => 'Harmonisation des éphémérides et du Fiqh',
  header: () => 'ASTRONOMIE PHYSIQUE & FIQH CANONIQUE',
  intro: ({ methodDisplay }) => `Cette synthèse explicative détaille l'harmonisation exacte entre l'astrophysique pure et les critères canoniques appliqués par la méthode ${methodDisplay}.`,
  badge: ({ num, methodDisplay, fajrAngle, ishaAngle, ishaInterval, isHanafi }) => `Méthode active : ${methodDisplay} (Fajr ${num(fajrAngle)}°, Icha ${ishaInterval > 0 ? num(ishaInterval) + ' min' : num(ishaAngle) + '°'}) · Asr : ${isHanafi ? 'École Hanafi (2x ombre)' : 'Majorité Shafi/Maliki/Hanbali (1x ombre)'}`,
  s1Title: ({ num, astroTimes, prayerTimes }) => `Fajr (${num(prayerTimes.fajr)}) vs Aube Astronomique -18° (${num(astroTimes.dawn18HM)})`,
  s1CardLabel: () => 'Sur la carte du Soleil (Aube) :',
  s1Card: ({ num, astroTimes, cityName }) => `La ligne encadrée indique l'aube astronomique physique universelle à -18,0° sous l'horizon (première diffusion photonique dans la haute atmosphère selon la NASA et l'UAI). Le soleil atteint -18,0° aujourd'hui à ${cityName} à ${num(astroTimes.dawn18HMS)}, d'où ${num(astroTimes.dawn18HM)}.`,
  s1PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `Sur l'écran des Prières (${num(prayerTimes.fajr)}) selon ${methodDisplay} :`,
  s1Prayer18: ({ num, astroTimes, prayerTimes, methodDisplay }) => `La méthode configurée (${methodDisplay}) utilise l'angle de -18,0° pour l'aube véritable (Al-Fajr As-Sadiq / البياض المعترض). Le calcul astronomique à -18° donne aujourd'hui ${num(astroTimes.dawn18HMS)}, ce qui donne ${num(prayerTimes.fajr)} dans les deux vues, créant une concordance parfaite.`,
  s1PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, fajrAngle }) => `La méthode configurée (${methodDisplay}) retient un angle canonique de -${num(fajrAngle)}° pour l'aube véritable. Le soleil atteint cette dépression à ${num(astroTimes.methodDawnHMS)}, fixant le Fajr à ${num(prayerTimes.fajr)}. Pendant ce temps, l'aube astronomique universelle (-18°) se produit à ${num(astroTimes.dawn18HM)}, ce qui explique la variation.`,
  s2Title: ({ num, astroTimes, prayerTimes }) => `Lever du Soleil (${num(astroTimes.riseHM)}) vs Chourouq (${num(prayerTimes.sunrise)})`,
  s2AstroLabel: () => 'Astronomie physique :',
  s2Astro: ({ num, astroTimes, cityName }) => `Le bord supérieur du soleil apparaît géométriquement à l'horizon le matin à ${cityName} à ${num(astroTimes.riseHMS)} (affiché ${num(astroTimes.riseHM)} en troncature).`,
  s2FiqhLabel: () => 'Fiqh liturgique (Fin du temps du Fajr) :',
  s2Fiqh: ({ num, prayerTimes }) => `Le temps légal de la prière du Fajr prend fin dès le tout premier rayon visible à l'horizon. L'arrondi de précaution à ${num(prayerTimes.sunrise)} certifie avec certitude la fin de validité du Fajr et prévient toute prière durant l'intervalle prohibé du lever.`,
  s3Title: ({ num, astroTimes, prayerTimes }) => `Transit méridien (${num(astroTimes.transitHM)}) vs Dhouhr (${num(prayerTimes.dhuhr)})`,
  s3CardLabel: () => 'Sur la carte du Soleil :',
  s3Card: ({ num, astroTimes }) => `Le centre du Soleil passe au méridien local aujourd'hui à ${num(astroTimes.transitHMS)} (heure locale du lieu), affiché à la minute ${num(astroTimes.transitHM)}.`,
  s3PrayerLabel: ({ num, prayerTimes }) => `Sur l'écran des Prières (${num(prayerTimes.dhuhr)}) :`,
  s3Prayer: ({ num, prayerTimes, methodDisplay, dhuhrBufferMin }) => `Le Dhouhr commence après le Zawal, le passage du Soleil au méridien local. La méthode ${methodDisplay} ajoute une marge de calcul de +${num(dhuhrBufferMin)} min après le transit puis arrondit à la minute supérieure si des secondes subsistent : ${num(prayerTimes.dhuhr)}.`,
  s4Title: ({ num, astroTimes, prayerTimes }) => `Coucher du Soleil (${num(astroTimes.setHM)}) vs Maghrib (${num(prayerTimes.maghrib)})`,
  s4AstroLabel: () => 'Astronomie physique :',
  s4Astro: ({ num, astroTimes, cityName }) => `Le disque solaire disparaît sous l'horizon le soir à ${cityName} à ${num(astroTimes.setHMS)} (affiché ${num(astroTimes.setHM)} en troncature).`,
  s4FiqhLabel: () => 'Fiqh liturgique (Rupture du jeûne / Iftar) :',
  s4Fiqh: ({ num, astroTimes, prayerTimes }) => `La rupture du jeûne (Iftar) et la validité de la prière du Maghrib exigent impérativement la disparition intégrale et certaine de la totalité du disque sous l'horizon. La règle canonique arrondit ${num(astroTimes.setHMS)} à ${num(prayerTimes.maghrib)} par précaution légale absolue afin d'éviter d'interrompre le jeûne ne serait-ce qu'une seconde trop tôt.`,
  s5Title: ({ num, astroTimes, prayerTimes }) => `Icha (${num(prayerTimes.isha)}) vs Crépuscule Astronomique -18° (${num(astroTimes.dusk18HM)})`,
  s5CardLabel: () => 'Sur la carte du Soleil (Crépuscules) :',
  s5Card: ({ num, astroTimes, cityName }) => `La ligne encadrée indique le crépuscule astronomique physique universel à -18,0° sous l'horizon (disparition totale de toute diffusion photonique dans la haute atmosphère selon la NASA et l'UAI). Le soleil atteint -18,0° aujourd'hui à ${cityName} à ${num(astroTimes.dusk18HMS)}, d'où ${num(astroTimes.dusk18HM)}.`,
  s5PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `Sur l'écran des Prières (${num(prayerTimes.isha)}) selon ${methodDisplay} :`,
  s5PrayerInterval: ({ num, prayerTimes, methodDisplay, ishaInterval }) => `La méthode configurée (${methodDisplay}) applique une règle d'intervalle fixe : l'Icha débute exactement ${num(ishaInterval)} minutes après le coucher du soleil (Maghrib ${num(prayerTimes.maghrib)} + ${num(ishaInterval)} min = ${num(prayerTimes.isha)}). Ce calcul est temporel et ne dépend pas d'un angle sous l'horizon.`,
  s5Prayer18: ({ num, prayerTimes, methodDisplay }) => `La méthode configurée (${methodDisplay}) retient un angle de -18,0° pour l'Icha (disparition du crépuscule blanc). Il y a donc concordance directe avec le crépuscule astronomique à ${num(prayerTimes.isha)} !`,
  s5PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, ishaAngle }) => `La méthode configurée (${methodDisplay}) retient l'angle canonique de -${num(ishaAngle)}° sous l'horizon (disparition de la lueur rouge Ash-Shafaq al-Ahmar). À cet angle précis de -${num(ishaAngle)}°, le soleil est calculé à ${num(astroTimes.methodDuskHMS)}, soit exactement ${num(prayerTimes.isha)} !`,
  tableTitle: () => 'SYNTHÈSE EN DIRECT · ASTRONOMIE & FIQH',
  colEvent: () => 'Événement',
  colAstro: () => 'Astronomie',
  colPrayer: () => 'Prière (Fiqh)',
  colRule: () => 'Règle Canonique',
  rFajr: () => 'Fajr',
  rFajr18: ({ methodDisplay }) => `Concordance exacte (${methodDisplay} = 18°)`,
  rFajrOther: ({ num, fajrAngle }) => `Angle méthode : ${num(fajrAngle)}°`,
  rSunrise: () => 'Chourouq',
  rSunriseRule: () => 'Arrondi de sécurité de fin de validité du Fajr',
  rDhuhr: () => 'Dhouhr',
  rDhuhrRule: ({ num, dhuhrBufferMin }) => `Zawal obligatoire (+${num(dhuhrBufferMin)} min déclin + arrondi)`,
  rAsr: () => 'Asr',
  rAsrHanafi: () => 'École Hanafi (2x ombre du gnomon)',
  rAsrMajority: () => 'Majorité Shafi/Maliki/Hanbali (1x ombre)',
  rMaghrib: () => 'Maghrib',
  rMaghribRule: () => 'Arrondi de précaution pour disparition totale du disque (Iftar)',
  rIsha: () => 'Icha',
  rIshaInterval: ({ num, ishaInterval }) => `Intervalle de ${num(ishaInterval)} min après Maghrib`,
  rIsha18: () => 'Concordance exacte (-18° crépuscule blanc)',
  rIshaOther: ({ num, ishaAngle }) => `Angle à -${num(ishaAngle)}° (lueur rouge Ash-Shafaq)`,
  collapse: () => '▲ Réduire l\'harmonisation',
};

const CONC_EN: ConcDict = {
  cta: () => 'Astronomical & Fiqh Concordance',
  header: () => 'ASTRONOMY & CANONICAL FIQH CONCORDANCE',
  intro: ({ methodDisplay }) => `This guide details the exact concordance between raw astrophysics and canonical liturgical jurisprudence under ${methodDisplay}.`,
  badge: ({ num, methodDisplay, fajrAngle, ishaAngle, ishaInterval, isHanafi }) => `Active Method: ${methodDisplay} (Fajr ${num(fajrAngle)}°, Isha ${ishaInterval > 0 ? num(ishaInterval) + ' min' : num(ishaAngle) + '°'}) · Asr Madhab: ${isHanafi ? 'Hanafi (2x shadow)' : 'Majority (Shafi/Maliki/Hanbali)'}`,
  s1Title: ({ num, astroTimes, prayerTimes }) => `Fajr (${num(prayerTimes.fajr)}) vs Astronomical Dawn -18° (${num(astroTimes.dawn18HM)})`,
  s1CardLabel: () => 'On Sun Ephemeris Card (Dawn):',
  s1Card: ({ num, astroTimes, cityName }) => `The ephemeris indicates universal physical dawn at -18.0° below horizon (first solar photons scattering according to NASA/IAU). The sun reaches -18° today in ${cityName} at ${num(astroTimes.dawn18HMS)}, displayed as ${num(astroTimes.dawn18HM)}.`,
  s1PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `On Prayer Screen (${num(prayerTimes.fajr)}) using ${methodDisplay}:`,
  s1Prayer18: ({ num, astroTimes, prayerTimes, methodDisplay }) => `The ${methodDisplay} method uses -18.0° for true dawn (Al-Fajr As-Sadiq). The astronomical calculation at -18° yields ${num(astroTimes.dawn18HMS)}, producing ${num(prayerTimes.fajr)} in both screens, in perfect agreement.`,
  s1PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, fajrAngle }) => `The ${methodDisplay} method uses -${num(fajrAngle)}° for true dawn. Sun reaches this angle at ${num(astroTimes.methodDawnHMS)}, setting Fajr at ${num(prayerTimes.fajr)}. Meanwhile, universal astronomical dawn (-18°) occurs at ${num(astroTimes.dawn18HM)}, explaining the difference.`,
  s2Title: ({ num, astroTimes, prayerTimes }) => `Sunrise (${num(astroTimes.riseHM)}) vs Chourouq (${num(prayerTimes.sunrise)})`,
  s2AstroLabel: () => 'Raw Astrophysics:',
  s2Astro: ({ num, astroTimes, cityName }) => `Sun's upper limb emerges at morning in ${cityName} at ${num(astroTimes.riseHMS)} (displayed as ${num(astroTimes.riseHM)}).`,
  s2FiqhLabel: () => 'Liturgical Fiqh (End of Fajr):',
  s2Fiqh: ({ num, prayerTimes }) => `Fajr legal time ends upon the very first visible ray of sunrise. Rounding up to ${num(prayerTimes.sunrise)} certifies the complete conclusion of Fajr and prevents praying during the forbidden sunrise window.`,
  s3Title: ({ num, astroTimes, prayerTimes }) => `Meridian transit (${num(astroTimes.transitHM)}) vs Dhuhr (${num(prayerTimes.dhuhr)})`,
  s3CardLabel: () => 'On Sun Ephemeris Card:',
  s3Card: ({ num, astroTimes }) => `The Sun's center crosses the local meridian today at ${num(astroTimes.transitHMS)} local time, displayed to the minute as ${num(astroTimes.transitHM)}.`,
  s3PrayerLabel: ({ num, prayerTimes }) => `On Prayer Times Screen (${num(prayerTimes.dhuhr)}):`,
  s3Prayer: ({ num, prayerTimes, methodDisplay, dhuhrBufferMin }) => `Dhuhr begins after Zawal, the Sun's passage across the local meridian. Method ${methodDisplay} adds a calculation buffer of +${num(dhuhrBufferMin)} min after transit and rounds up to the next minute when seconds remain, yielding ${num(prayerTimes.dhuhr)}.`,
  s4Title: ({ num, astroTimes, prayerTimes }) => `Sunset (${num(astroTimes.setHM)}) vs Maghrib (${num(prayerTimes.maghrib)})`,
  s4AstroLabel: () => 'Raw Astrophysics:',
  s4Astro: ({ num, astroTimes, cityName }) => `The solar disk disappears below the horizon at evening in ${cityName} at ${num(astroTimes.setHMS)} (displayed as ${num(astroTimes.setHM)}).`,
  s4FiqhLabel: () => 'Liturgical Fiqh (Fast-breaking / Iftar):',
  s4Fiqh: ({ num, astroTimes, prayerTimes }) => `Fast-breaking (Iftar) and Maghrib prayer strictly require the complete, unquestioned disappearance of the entire solar disk below the horizon. The canonical rule rounds up from ${num(astroTimes.setHMS)} to ${num(prayerTimes.maghrib)} to ensure no fast is broken prematurely.`,
  s5Title: ({ num, astroTimes, prayerTimes }) => `Isha (${num(prayerTimes.isha)}) vs Astronomical Twilight -18° (${num(astroTimes.dusk18HM)})`,
  s5CardLabel: () => 'On Sun Ephemeris Card (Astrophysics):',
  s5Card: ({ num, astroTimes, cityName }) => `The ephemeris indicates universal physical twilight at -18.0° below horizon (total absence of solar photons according to NASA/IAU). The sun reaches -18° today in ${cityName} at ${num(astroTimes.dusk18HMS)}, displayed as ${num(astroTimes.dusk18HM)}.`,
  s5PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `On Prayer Screen (${num(prayerTimes.isha)}) using ${methodDisplay}:`,
  s5PrayerInterval: ({ num, prayerTimes, methodDisplay, ishaInterval }) => `The ${methodDisplay} method applies a fixed interval: Isha begins exactly ${num(ishaInterval)} minutes after sunset (Maghrib ${num(prayerTimes.maghrib)} + ${num(ishaInterval)}m = ${num(prayerTimes.isha)}). It does not depend on a depression angle.`,
  s5Prayer18: ({ num, prayerTimes, methodDisplay }) => `The ${methodDisplay} method uses -18.0° for Isha (full disappearance of white twilight). It perfectly matches astronomical twilight at ${num(prayerTimes.isha)}!`,
  s5PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, ishaAngle }) => `The ${methodDisplay} method uses -${num(ishaAngle)}° for red twilight disappearance (Ash-Shafaq al-Ahmar). The sun reaches this exact angle at ${num(astroTimes.methodDuskHMS)}, yielding exactly ${num(prayerTimes.isha)}!`,
  tableTitle: () => 'LIVE CONCORDANCE TABLE',
  colEvent: () => 'Event',
  colAstro: () => 'Astronomy',
  colPrayer: () => 'Prayer (Fiqh)',
  colRule: () => 'Canonical Rule',
  rFajr: () => 'Fajr',
  rFajr18: ({ methodDisplay }) => `Exact match (${methodDisplay} = 18°)`,
  rFajrOther: ({ num, fajrAngle }) => `Method angle: ${num(fajrAngle)}°`,
  rSunrise: () => 'Chourouq',
  rSunriseRule: () => 'End of Fajr safety rounding',
  rDhuhr: () => 'Dhouhr',
  rDhuhrRule: ({ num, dhuhrBufferMin }) => `Mandatory Zawal (+${num(dhuhrBufferMin)}m decline)`,
  rAsr: () => 'Asr',
  rAsrHanafi: () => 'Hanafi Madhab (2x shadow)',
  rAsrMajority: () => 'Majority (Shafi/Maliki/Hanbali)',
  rMaghrib: () => 'Maghrib',
  rMaghribRule: () => 'Full disk disappearance (Iftar)',
  rIsha: () => 'Icha',
  rIshaInterval: ({ num, ishaInterval }) => `${num(ishaInterval)}m interval after Maghrib`,
  rIsha18: () => 'Exact match (-18° white dusk)',
  rIshaOther: ({ num, ishaAngle }) => `-${num(ishaAngle)}° angle for red twilight`,
  collapse: () => '▲ Collapse Explanation',
};

const CONC_AR: ConcDict = {
  cta: () => 'التوافق بين الفلك والتقويم الشرعي',
  header: () => 'التوافق الفلكي والفقهي',
  intro: ({ methodDisplay }) => `تبيّن هذه المقارنة التوافق التام بين الحسابات الفلكية الفيزيائية الخام والضوابط الشرعية المعتمدة في طريقة ${methodDisplay}.`,
  badge: ({ num, methodDisplay, fajrAngle, ishaAngle, ishaInterval, isHanafi }) => `الطريقة النشطة : ${methodDisplay} (الفجر ${num(fajrAngle)}°، العشاء ${ishaInterval > 0 ? num(ishaInterval) + ' دقيقة' : num(ishaAngle) + '°'}) · مذهب العصر : ${isHanafi ? 'حنفي (ظل مثلين)' : 'جمهور (شافعي/مالكي/حنبلي)'}`,
  s1Title: ({ num, astroTimes, prayerTimes }) => `الفجر (${num(prayerTimes.fajr)}) مقابل الفجر الفلكي -١٨° (${num(astroTimes.dawn18HM)})`,
  s1CardLabel: () => 'في مرصد الشمس (الفجر الفلكي) :',
  s1Card: ({ num, astroTimes, cityName }) => `تشير السجلات إلى الفجر الفلكي الفيزيائي عند زاوية -١٨٫٠° تحت الأفق (أول استشعار للضوء في طبقات الجو العليا وفق NASA وIAU). تبلغ الشمس زاوية -١٨° اليوم في ${cityName} عند ${num(astroTimes.dawn18HMS)}، وتُعرض مقربة إلى ${num(astroTimes.dawn18HM)}.`,
  s1PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `في صلاة الفجر (${num(prayerTimes.fajr)}) وفق ${methodDisplay} :`,
  s1Prayer18: ({ num, astroTimes, prayerTimes, methodDisplay }) => `تعتمد طريقة ${methodDisplay} زاوية -١٨٫٠° للفجر الصادق (البياض المعترض). والحساب الفلكي عند -١٨° اليوم يسجل ${num(astroTimes.dawn18HMS)}، ما يعطي ${num(prayerTimes.fajr)} في كِلا العرضين، محققاً تطابقاً كلياً تاماً.`,
  s1PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, fajrAngle }) => `تعتمد طريقة ${methodDisplay} زاوية -${num(fajrAngle)}° للفجر الصادق. وتبلغ الشمس هذه الزاوية عند ${num(astroTimes.methodDawnHMS)}، ما يعطي صلاة الفجر في تمام ${num(prayerTimes.fajr)}. بالمقابل، يقع الشفق الفلكي العالمي (-١٨°) عند ${num(astroTimes.dawn18HM)}، وهذا يفسر الفارق الزمني بينهما.`,
  s2Title: ({ num, astroTimes, prayerTimes }) => `شروق الشمس (${num(astroTimes.riseHM)}) مقابل الشروق (${num(prayerTimes.sunrise)})`,
  s2AstroLabel: () => 'الفيزياء الفلكية الخام :',
  s2Astro: ({ num, astroTimes, cityName }) => `يظهر طرف القرص الشمسي صباحاً في ${cityName} عند ${num(astroTimes.riseHMS)} (يعرض ${num(astroTimes.riseHM)} في التقريب).`,
  s2FiqhLabel: () => 'الضابط الفقهي (خروج وقت الفجر) :',
  s2Fiqh: ({ num, prayerTimes }) => `ينتهي وقت الفجر شرعاً عند أول بزوغ للقرص الشمسي فوق الأفق. ويضمن التقريب إلى ${num(prayerTimes.sunrise)} خروج وقت الفجر التام بيقين وتجنب الصلاة وقت طلوع الشمس المنهي عنه قطيعاً.`,
  s3Title: ({ num, astroTimes, prayerTimes }) => `الزوال الفلكي (${num(astroTimes.transitHM)}) مقابل صلاة الظهر (${num(prayerTimes.dhuhr)})`,
  s3CardLabel: () => 'في مرصد الشمس :',
  s3Card: ({ num, astroTimes }) => `يحدث عبور مركز الشمس لخط الزوال المحلي اليوم عند ${num(astroTimes.transitHMS)} بالتوقيت المحلي للموقع، ويُعرض إلى الدقيقة عند ${num(astroTimes.transitHM)}.`,
  s3PrayerLabel: ({ num, prayerTimes }) => `في صلاة الظهر (${num(prayerTimes.dhuhr)}) :`,
  s3Prayer: ({ num, prayerTimes, methodDisplay, dhuhrBufferMin }) => `يبدأ وقت الظهر بعد الزوال، أي بعد عبور الشمس خط الزوال. وتضيف طريقة ${methodDisplay} هامشاً حسابياً قدره +${num(dhuhrBufferMin)} دقيقة بعد العبور، ثم تقرّب الوقت إلى الدقيقة الأعلى عند وجود ثوانٍ، فيكون ${num(prayerTimes.dhuhr)}.`,
  s4Title: ({ num, astroTimes, prayerTimes }) => `غروب الشمس (${num(astroTimes.setHM)}) مقابل المغرب (${num(prayerTimes.maghrib)})`,
  s4AstroLabel: () => 'الفيزياء الفلكية الخام :',
  s4Astro: ({ num, astroTimes, cityName }) => `يغيب القرص الشمسي تحت الأفق مساءً في ${cityName} عند ${num(astroTimes.setHMS)} (يعرض ${num(astroTimes.setHM)}).`,
  s4FiqhLabel: () => 'الضابط الفقهي (صحة الإفطار) :',
  s4Fiqh: ({ num, astroTimes, prayerTimes }) => `صحة الإفطار ودخول وقت المغرب مشروطان شرعاً بزوال كامل جرم الشمس تحت الأفق يقيناً. وجبر الثواني من ${num(astroTimes.setHMS)} إلى ${num(prayerTimes.maghrib)} احتياط واجب يضمن عدم الإفطار بثانية واحدة قبل التحقق من الغروب.`,
  s5Title: ({ num, astroTimes, prayerTimes }) => `العشاء (${num(prayerTimes.isha)}) مقابل الشفق الفلكي -١٨° (${num(astroTimes.dusk18HM)})`,
  s5CardLabel: () => 'في مرصد الشمس (الفيزياء الفلكية) :',
  s5Card: ({ num, astroTimes, cityName }) => `تشير السجلات إلى الشفق الفلكي الفيزيائي التام عند زاوية -١٨٫٠° تحت الأفق (اختفاء أدنى ضوء شمسي في طبقات الجو وفق NASA وIAU). تبلغ الشمس زاوية -١٨° اليوم في ${cityName} تمام الساعة ${num(astroTimes.dusk18HMS)}، وتُعرض مقربة إلى ${num(astroTimes.dusk18HM)}.`,
  s5PrayerLabel: ({ num, prayerTimes, methodDisplay }) => `في صلاة العشاء (${num(prayerTimes.isha)}) وفق ${methodDisplay} :`,
  s5PrayerInterval: ({ num, prayerTimes, methodDisplay, ishaInterval }) => `تطبق طريقة ${methodDisplay} قاعدة الفاصل الزمني الثابت : يدخل وقت العشاء بعد انقضاء ${num(ishaInterval)} دقيقة من غروب الشمس (المغرب ${num(prayerTimes.maghrib)} + ${num(ishaInterval)} د = ${num(prayerTimes.isha)}). لذا لا يعتمد هذا التوقيت على زاوية انخفاض تحت الأفق.`,
  s5Prayer18: ({ num, prayerTimes, methodDisplay }) => `تعتمد طريقة ${methodDisplay} زاوية -١٨٫٠° للعشاء (مغيب الشفق الأبيض التام). لذا يتطابق وقت العشاء كلياً مع الشفق الفلكي عند الساعة ${num(prayerTimes.isha)} !`,
  s5PrayerOther: ({ num, astroTimes, prayerTimes, methodDisplay, ishaAngle }) => `تعتمد طريقة ${methodDisplay} زاوية -${num(ishaAngle)}° لمغيب الشفق الأحمر (الشفق الشرعي). وتبلغ الشمس هذه الزاوية المحددة بدقة عند الساعة ${num(astroTimes.methodDuskHMS)}، أي تمام الساعة ${num(prayerTimes.isha)} !`,
  tableTitle: () => 'جدول التوافق الحي · فلك وشريعة',
  colEvent: () => 'الحدث',
  colAstro: () => 'فلكي (شمس)',
  colPrayer: () => 'شرعي (صلاة)',
  colRule: () => 'العلة والضابط',
  rFajr: () => 'الفجر',
  rFajr18: ({ methodDisplay }) => `تطابق تام (${methodDisplay} = ١٨°)`,
  rFajrOther: ({ num, fajrAngle }) => `زاوية الطريقة : ${num(fajrAngle)}°`,
  rSunrise: () => 'الشروق',
  rSunriseRule: () => 'احتياط انتهاء الفجر',
  rDhuhr: () => 'الظهر',
  rDhuhrRule: ({ num, dhuhrBufferMin }) => `وجوب الزوال (+${num(dhuhrBufferMin)} د ميل)`,
  rAsr: () => 'العصر',
  rAsrHanafi: () => 'المذهب الحنفي (ظل مثلين)',
  rAsrMajority: () => 'الجمهور (مالكي/شافعي/حنبلي)',
  rMaghrib: () => 'المغرب',
  rMaghribRule: () => 'يقين غياب القرص (الإفطار)',
  rIsha: () => 'العشاء',
  rIshaInterval: ({ num, ishaInterval }) => `فاصل ${num(ishaInterval)} دقيقة بعد المغرب`,
  rIsha18: () => 'تطابق تام (الشفق الأبيض -١٨°)',
  rIshaOther: ({ num, ishaAngle }) => `زاوية -${num(ishaAngle)}° للشفق الأحمر`,
  collapse: () => '▲ إغلاق الشرح التوضيحي',
};

export const CONC_TXT = { fr: CONC_FR, en: CONC_EN, ar: CONC_AR } as const;

/** Petits libellés fixes (hors contexte de calcul). */
export const CONC_UI = {
  fr: { live: 'Heure du lieu', shadow1: 'Ombre = 1x', shadow2: 'Ombre = 2x', next: 'Prochaine prière', loading: 'Calcul en cours…', unavailable: 'Calcul indisponible pour ce lieu et cette date.' },
  en: { live: 'Local time', shadow1: 'Shadow = 1x', shadow2: 'Shadow = 2x', next: 'Next prayer', loading: 'Computing…', unavailable: 'Calculation unavailable for this place and date.' },
  ar: { live: 'التوقيت المحلي', shadow1: 'الظل = ١×', shadow2: 'الظل = ٢×', next: 'الصلاة القادمة', loading: 'جارٍ الحساب…', unavailable: 'الحساب غير متاح لهذا المكان وهذا التاريخ.' },
} as const;

/** Libellés de méthode (identiques à l'application). */
export const CONC_METHODS: Record<string, { fr: string; en: string; ar: string }> = {
  MuslimWorldLeague: {
    fr: 'Ligue Islamique Mondiale (MWL)',
    en: 'Muslim World League (MWL)',
    ar: 'رابطة العالم الإسلامي (MWL)',
  },
  Egyptian: {
    fr: 'Autorité Égyptienne (EGAS)',
    en: 'Egyptian General Authority',
    ar: 'الهيئة المصرية العامة للمساحة',
  },
  Karachi: {
    fr: 'Université de Karachi',
    en: 'University of Karachi',
    ar: 'جامعة العلوم الإسلامية بكراتشي',
  },
  UmmAlQura: {
    fr: 'Umm al-Qura (La Mecque)',
    en: 'Umm al-Qura (Makkah)',
    ar: 'جامعة أم القرى (مكة المكرمة)',
  },
  Dubai: {
    fr: 'Dubaï (Awqaf)',
    en: 'Dubai',
    ar: 'دائرة الشؤون الإسلامية بدبي',
  },
  MoonsightingCommittee: {
    fr: 'Comité Moonsighting',
    en: 'Moonsighting Committee',
    ar: 'لجنة مراقبة الأهلة العالمية',
  },
  NorthAmerica: {
    fr: 'ISNA (Amérique du Nord)',
    en: 'ISNA (North America)',
    ar: 'الجمعية الإسلامية لأمريكا الشمالية (ISNA)',
  },
  Kuwait: {
    fr: 'Ministère des Awqaf (Koweït)',
    en: 'Kuwait Awqaf',
    ar: 'وزارة الأوقاف والشؤون الإسلامية (الكويت)',
  },
  Qatar: {
    fr: 'Ministère des Awqaf (Qatar)',
    en: 'Qatar Awqaf',
    ar: 'وزارة الأوقاف والشؤون الإسلامية (قطر)',
  },
  Singapore: {
    fr: 'MUIS (Singapour)',
    en: 'MUIS (Singapore)',
    ar: 'مجلس أوغاما إسلام سينغافورا (MUIS)',
  },
  Tehran: {
    fr: 'Institut de Géophysique (Téhéran)',
    en: 'Tehran Geophysics',
    ar: 'معهد الجيوفيزياء بجامعة طهران',
  },
  Turkey: {
    fr: 'Diyanet (Turquie)',
    en: 'Diyanet (Turkey)',
    ar: 'رئاسة الشؤون الدينية التركية (Diyanet)',
  },
  UOIF: {
    fr: 'UOIF / Musulmans de France (12°)',
    en: 'UOIF (France 12°)',
    ar: 'اتحاد المنظمات الإسلامية بفرنسا (١٢°)',
  },
  Morocco: {
    fr: 'Ministère des Habous (Maroc)',
    en: 'Morocco Habous',
    ar: 'وزارة الأوقاف والشؤون الإسلامية (المغرب)',
  },
  Tunisia: {
    fr: 'Ministère des Affaires Religieuses (Tunisie)',
    en: 'Tunisia Religious Affairs',
    ar: 'وزارة الشؤون الدينية (تونس)',
  },
  Algeria: {
    fr: 'Ministère des Affaires Religieuses (Algérie)',
    en: 'Algeria Religious Affairs',
    ar: 'وزارة الشؤون الدينية (الجزائر)',
  },
};
