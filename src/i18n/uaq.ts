// Textes FR / EN / AR des composants de l'outil « Observation du croissant » (section Oumm al-Qura, calculateur, bannière).
// Source unique : les composants importent d'ici, aucun texte n'est écrit en dur dans les .tsx.

export const SKY_VIEW_TXT = {
  fr: { title: 'Le ciel au meilleur instant', alt: 'Hauteur', az: 'Azimut', below: 'sous l’horizon', sun: 'Soleil', moon: 'Lune', west: 'Ouest', cap: 'Photo réelle de la Lune (NASA SVS) à cette phase, orientée comme vue depuis ce lieu. Taille agrandie ; positions du Soleil et de la Lune à l’échelle.' },
  en: { title: 'The sky at best time', alt: 'Altitude', az: 'Azimuth', below: 'below horizon', sun: 'Sun', moon: 'Moon', west: 'West', cap: 'Real photo of the Moon (NASA SVS) at this phase, oriented as seen from this place. Disc enlarged; Sun and Moon positions to scale.' },
  ar: { title: 'السماء في أفضل لحظة', alt: 'الارتفاع', az: 'السمت', below: 'تحت الأفق', sun: 'الشمس', moon: 'القمر', west: 'غرب', cap: 'صورة حقيقية للقمر (ناسا SVS) في هذه المرحلة، بالاتجاه الذي يُرى من هذا المكان. القرص مكبَّر؛ مواضع الشمس والقمر بمقياس حقيقي.' },
} as const;

export const BANNER_LIVE_TXT = { fr: 'Direct', en: 'Live', ar: 'مباشر' } as const;

export const OBSERVATORY_TXT = {
  fr: { solar: 'Zénith Solaire', lunar: 'Zénith Lunaire', alt: 'Alt', lit: 'éclairé', clouds: 'Nuages', cloudMass: 'Masse nuageuse', feels: 'Ressenti', today: 'Auj.', stale: 'Données anciennes', obs: 'Conditions d’observation', refraction: 'Réfraction', transparency: 'Transparence', moonAir: 'Masse Lune', kmh: 'km/h', km: 'km', hpa: 'hPa', note: 'Estimation basée sur les données météo et un modèle, pas une mesure directe du ciel.', weatherOff: 'Météo de La Mecque indisponible pour le moment.' },
  en: { solar: 'Solar Zenith', lunar: 'Lunar Zenith', alt: 'Alt', lit: 'illuminated', clouds: 'Clouds', cloudMass: 'Cloud Cover', feels: 'Feels like', today: 'Today', stale: 'Outdated data', obs: 'Observing conditions', refraction: 'Refraction', transparency: 'Transparency', moonAir: 'Moon airmass', kmh: 'km/h', km: 'km', hpa: 'hPa', note: 'Estimate based on weather data and a model, not a direct measurement of the sky.', weatherOff: 'Mecca weather is unavailable right now.' },
  ar: { solar: 'السمت الشمسي', lunar: 'السمت القمري', alt: 'الارتفاع', lit: 'مضاء', clouds: 'سحب', cloudMass: 'الكتلة السحابية', feels: 'المحسوسة', today: 'اليوم', stale: 'بيانات قديمة', obs: 'ظروف الرصد', refraction: 'الانكسار', transparency: 'الشفافية', moonAir: 'كتلة القمر', kmh: 'كم/س', km: 'كم', hpa: 'هـ.ب', note: 'تقدير يستند إلى بيانات الطقس ونموذج، وليس قياسًا مباشرًا للسماء.', weatherOff: 'طقس مكة غير متاح حاليًا.' },
} as const;

export const MOON_INSTANT_TXT = {
  fr: {
    title: 'Lune à cet instant', illum: 'Éclairée', phase: 'Phase', age: 'Âge', elong: 'Élongation', topo: 'vue du sol', alt: 'Hauteur', az: 'Azimut', dist: 'Distance',
    h: 'h', d: 'j', km: 'km', waxing: 'croissante', waning: 'décroissante',
    names: ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Gibbeuse croissante', 'Pleine lune', 'Gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'],
    below: 'sous l’horizon', above: 'au-dessus de l’horizon',
  },
  en: {
    title: 'Moon at this instant', illum: 'Illuminated', phase: 'Phase', age: 'Age', elong: 'Elongation', topo: 'topocentric', alt: 'Altitude', az: 'Azimuth', dist: 'Distance',
    h: 'h', d: 'd', km: 'km', waxing: 'waxing', waning: 'waning',
    names: ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'],
    below: 'below the horizon', above: 'above the horizon',
  },
  ar: {
    title: 'القمر في هذه اللحظة', illum: 'المضاء', phase: 'الطور', age: 'العمر', elong: 'الاستطالة', topo: 'من موقع الراصد', alt: 'الارتفاع', az: 'السمت', dist: 'المسافة',
    h: 'س', d: 'يوم', km: 'كم', waxing: 'متزايد', waning: 'متناقص',
    names: ['المحاق', 'هلال متزايد', 'التربيع الأول', 'أحدب متزايد', 'البدر', 'أحدب متناقص', 'التربيع الأخير', 'هلال متناقص'],
    below: 'تحت الأفق', above: 'فوق الأفق',
  },
} as const;

export const NAKED_EYE_TXT = {
  fr: {
    title: 'Visibilité à l’œil nu', at: 'au meilleur instant', best: 'Instant de meilleure visibilité = coucher du Soleil + 4/9 du décalage des couchers.',
    odeh: 'Odeh', yallop: 'Yallop', zone: 'zone', margin: 'marge V',
    rows: { arcv: 'Écart de hauteur Lune − Soleil', danjon: 'Élongation (limite de Danjon)', width: 'Largeur du croissant', age: 'Âge de la Lune', lag: 'Décalage des couchers' },
    refs: 'Repères usuels (indicatifs) : écart ≥ 8°, élongation ≥ 7°, largeur ≥ 0,5′, âge ≥ 15 h, décalage ≥ 40 min.',
    y: { A: 'visible facilement à l’œil nu', B: 'visible à l’œil nu dans de bonnes conditions', C: 'aide optique utile pour le repérer', D: 'aide optique nécessaire', E: 'visible au télescope seulement', F: 'invisible même au télescope' },
    caveat: 'Calcul géométrique indicatif, sans météo ni transparence à cette date. La déclaration officielle relève des autorités compétentes.',
    min: 'min', h: 'h',
  },
  en: {
    title: 'Naked-eye visibility', at: 'at best time', best: 'Best time = sunset + 4/9 of the sunset–moonset lag.',
    odeh: 'Odeh', yallop: 'Yallop', zone: 'zone', margin: 'V margin',
    rows: { arcv: 'Moon − Sun altitude difference', danjon: 'Elongation (Danjon limit)', width: 'Crescent width', age: 'Moon age', lag: 'Sunset–moonset lag' },
    refs: 'Usual guidelines (indicative): difference ≥ 8°, elongation ≥ 7°, width ≥ 0.5′, age ≥ 15 h, lag ≥ 40 min.',
    y: { A: 'easily visible to the naked eye', B: 'visible to the naked eye in good conditions', C: 'optical aid may be needed to find it', D: 'optical aid needed', E: 'visible with a telescope only', F: 'not visible even with a telescope' },
    caveat: 'Indicative geometric calculation, without weather or transparency for that date. The official declaration rests with the competent authorities.',
    min: 'min', h: 'h',
  },
  ar: {
    title: 'إمكانية الرؤية بالعين المجردة', at: 'في أفضل لحظة', best: 'أفضل لحظة = غروب الشمس + 4/9 من الفارق بين الغروبين.',
    odeh: 'عودة', yallop: 'يالوب', zone: 'النطاق', margin: 'هامش V',
    rows: { arcv: 'فرق الارتفاع بين القمر والشمس', danjon: 'الاستطالة (حد دانجون)', width: 'عرض الهلال', age: 'عمر القمر', lag: 'فارق الغروبين' },
    refs: 'مرجعيات شائعة (إرشادية): الفرق ≥ ٨°، الاستطالة ≥ ٧°، العرض ≥ ٠٫٥′، العمر ≥ ١٥ س، المكث ≥ ٤٠ د.',
    y: { A: 'يُرى بسهولة بالعين المجردة', B: 'يُرى بالعين المجردة في ظروف جيدة', C: 'قد تلزم أداة بصرية لتحديده', D: 'تلزم أداة بصرية', E: 'يُرى بالتلسكوب فقط', F: 'لا يُرى حتى بالتلسكوب' },
    caveat: 'حساب هندسي إرشادي دون طقس أو شفافية في ذلك التاريخ. الإعلان الرسمي من اختصاص الجهات المعنية.',
    min: 'د', h: 'س',
  },
} as const;

export const UAQ_HEAD_TXT = {
  fr: { top: 'CALCUL DU MOIS LUNAIRE ·', name: 'OUMM AL-QURA', year: 'Année hégirienne active :', days: 'jours', day: 'jours', first: '1er', note: 'Ce critère est calendaire : il ne dit pas que le croissant sera visible à l’œil nu. Pour la visibilité, voir le calculateur plus bas.' },
  en: { top: 'LUNAR MONTH CALCULATION ·', name: 'UMM AL-QURA', year: 'Active Hijri Year:', days: 'days', day: 'days', first: '1st', note: 'This criterion is calendar-based: it does not mean the crescent will be visible to the naked eye. For visibility, see the calculator below.' },
  ar: { top: 'حساب بداية الشهر القمري ·', name: 'تقويم أم القرى', year: 'السنة الهجرية النشطة :', days: 'يوماً', day: 'يوماً', first: '١', note: 'هذا المعيار تقويمي: لا يعني أن الهلال سيكون مرئيًا بالعين المجردة. لمعرفة إمكانية الرؤية، انظر الحاسبة أدناه.' },
} as const;

export const UAQ_EVENTS_TXT = {
  fr: { conjunction: ['Conjonction géocentrique', 'Alignement Soleil-Lune'], sunset: ['Coucher du soleil à La Mecque', 'Soleil à l’horizon (0°)'], moonset: ['Coucher de la lune à La Mecque', 'Lune à l’horizon (0°)'], lag: ['Durée de présence (المكث)', 'Position du croissant au coucher du soleil'] },
  en: { conjunction: ['Geocentric Conjunction', 'Sun-Moon Alignment'], sunset: ['Sunset in Makkah', 'Sun at Horizon (0°)'], moonset: ['Moonset in Makkah', 'Moon at Horizon (0°)'], lag: ['Moon Lag Time', 'Crescent position at sunset'] },
  ar: { conjunction: ['الاقتران المركزي', 'محاذاة الشمس والقمر'], sunset: ['غروب الشمس بمكة', 'الشمس في الأفق (٠°)'], moonset: ['غروب القمر بمكة', 'القمر في الأفق (٠°)'], lag: ['مدة المكث', 'موقع الهلال عند غروب الشمس'] },
} as const;

export const CALCULATOR_TXT = {
  fr: { alt: 'Alt.', place: 'Lieu d’observation', custom: 'Ma position / autre lieu', h: 'Visibilité du croissant, partout dans le monde', s: 'Choisissez un lieu et un soir d’observation pour estimer la visibilité du croissant.' },
  en: { alt: 'Elev.', place: 'Observation place', custom: 'My location / other place', h: 'Crescent visibility, anywhere in the world', s: 'Choose a place and an observation evening to estimate crescent visibility.' },
  ar: { alt: 'الارتفاع', place: 'مكان الرصد', custom: 'موقعي / مكان آخر', h: 'رؤية الهلال في أي مكان في العالم', s: 'اختر مكانًا ومساءً للرصد لتقدير إمكانية رؤية الهلال.' },
} as const;

export const SKY_READOUT_TXT = {
  fr: { sun: 'Soleil', moon: 'Lune', alt: 'Alt', az: 'Az', km: 'km', ua: 'UA', zen: 'Zénith', lit: 'éclairé' },
  en: { sun: 'Sun', moon: 'Moon', alt: 'Alt', az: 'Az', km: 'km', ua: 'AU', zen: 'Zenith', lit: 'lit' },
  ar: { sun: 'الشمس', moon: 'القمر', alt: 'ارتفاع', az: 'سمت', km: 'كم', ua: 'و.ف', zen: 'السمت', lit: 'مضاء' },
} as const;

export const UAQ_MISC_TXT = {
  fr: { simulation: 'Simulation', live: 'Direct', sun: 'Soleil', moon: 'Lune', alt: 'Alt.', min: 'min', ah: 'AH',
    noteBelow: 'Soleil et Lune alignés sous l’horizon ({where}) : non observable.',
    noteAbove: 'Alignement au-dessus de l’horizon ({where}), mais Lune noyée dans la lumière du Soleil : non observable.' },
  en: { simulation: 'Simulation', live: 'Live', sun: 'Sun', moon: 'Moon', alt: 'Elev.', min: 'min', ah: 'AH',
    noteBelow: 'Sun and Moon aligned below the horizon ({where}): not observable.',
    noteAbove: 'Alignment above the horizon ({where}), but the Moon is lost in the Sun’s glare: not observable.' },
  ar: { simulation: 'محاكاة', live: 'مباشر', sun: 'الشمس', moon: 'القمر', alt: 'الارتفاع', min: 'د', ah: 'هـ',
    noteBelow: 'الشمس والقمر متحاذيان تحت الأفق ({where}): غير قابل للرصد.',
    noteAbove: 'المحاذاة فوق الأفق ({where})، لكن القمر يضيع في وهج الشمس: غير قابل للرصد.' },
} as const;
