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

/** Explication « Perspective & Surface » : reprise du panneau de l'écran Lune de l'application. */
export const PERSPECTIVE_TXT = {
  fr: {
    toggle: 'Perspective & Surface', hide: 'Masquer l’explication',
    s1: '1. Ce qui est strictement identique partout sur Terre au même instant :',
    a1: ['1.1. La fraction éclairée : ', 'le même pourcentage visible simultanément depuis n’importe quel point du globe.'],
    a2: ['1.2. Les régions géographiques lunaires éclairées : ', 'la Lune étant en rotation synchrone avec la Terre, elle nous présente toujours la même face. Le terminateur solaire (la frontière jour/nuit sur la Lune) passe donc exactement sur les mêmes cratères et les mêmes mers (ex. Mare Crisium) au même moment, où que vous soyez sur Terre.'],
    s2: '2. Ce qui varie selon l’observatoire (Local vs Ste Kaaba) :',
    b1: ['2.1. L’angle sous lequel on regarde le ciel (l’Angle Parallactique η) : ', 'La Terre est ronde. Deux observateurs situés à des latitudes et longitudes différentes n’ont pas le même « Haut » (leur zénith est incliné différemment dans l’espace).'],
    ex: 'L’exemple le plus parlant est celui des hémisphères :',
    n: ['Dans l’Hémisphère Nord (ex. Europe) : ', 'le premier croissant apparaît éclairé à droite en forme de « D ».'],
    sh: ['Dans l’Hémisphère Sud (ex. Afrique du Sud, Australie) : ', 'comme l’observateur a la tête inversée par rapport au pôle Nord, le même croissant au même moment apparaît éclairé à gauche en forme de « C » !'],
    eq: ['Près de l’Équateur et des tropiques (ex. Dakar, La Mecque) : ', 'la Lune monte à la verticale et le croissant ressemble souvent à une « barque » posée sur l’horizon (éclairé par le bas ou par le haut).'],
    b2: ['2.2. Rendu optique exact : ', 'en combinant l’angle parallactique et la direction du Soleil (Meeus Ch. 48), Wal-Asr fait pivoter dynamiquement la photo NASA pour refléter avec une fidélité absolue ce que voient vos yeux ou un télescope au sol.'],
    s3: '3. Pourquoi la visibilité du croissant dépend du lieu :',
    c1: ['3.1. Le coucher du Soleil n’a pas lieu au même instant partout : ', 'le croissant s’observe juste après le coucher du Soleil, qui arrive plus tard vers l’ouest. Chaque lieu regarde donc la Lune à un instant différent : plus à l’ouest, elle a plus d’heures d’âge, est plus éloignée du Soleil et a une fraction éclairée un peu plus grande.'],
    c2: ['3.2. La fraction éclairée ne dit pas si on peut voir la Lune : ', 'il faut aussi qu’elle soit au-dessus de l’horizon, assez haute et assez éloignée du Soleil pour ressortir sur un ciel encore clair après le coucher (hauteur, élongation, largeur du croissant).'],
    c3: ['3.3. Le lieu change l’angle de vue : ', 'la Terre est ronde, la latitude modifie l’angle entre l’horizon et l’écliptique, la hauteur de la Lune et la durée du crépuscule. La parallaxe lunaire déplace aussi légèrement la Lune vue du sol et change l’élongation d’un lieu à l’autre : la fraction éclairée bouge à peine, mais ce petit écart compte dans les critères de visibilité.'],
    c4: ['3.4. Conséquence pour La Mecque : ', 'une visibilité nulle à La Mecque ne garantit pas qu’elle soit nulle ailleurs. Si la conjonction a lieu juste après le coucher du Soleil à La Mecque, la Lune y est trop jeune pour être vue, alors qu’à l’ouest (Afrique de l’Ouest, Amériques) elle peut déjà être assez âgée au coucher. En pratique, si le croissant est visible à La Mecque, il l’est en général aussi plus à l’ouest le même soir ; ce n’est pas absolu, car le décalage entre les couchers dépend de la latitude.'],
  },
  en: {
    toggle: 'Perspective & Surface', hide: 'Hide the explanation',
    s1: '1. Strictly identical worldwide at the exact same moment:',
    a1: ['1.1. Illuminated fraction: ', 'the exact same percentage of visible light simultaneously from anywhere on Earth.'],
    a2: ['1.2. Illuminated lunar regions: ', 'as the Moon is tidally locked (synchronous rotation), it always presents the same face to Earth. The solar terminator crosses the exact same craters and maria (e.g. Mare Crisium) simultaneously.'],
    s2: '2. What varies between observatories (Local vs Holy Kaaba):',
    b1: ['2.1. Viewing angle from Earth (Parallactic Angle η): ', 'Earth is round. Two observers at different latitudes and longitudes do not share the same "Up" (their local zeniths point differently in space).'],
    ex: 'The clearest example is the contrast between hemispheres:',
    n: ['Northern Hemisphere (e.g. Europe): ', 'the waxing crescent is lit on the right, shaped like a "D".'],
    sh: ['Southern Hemisphere (e.g. South Africa, Australia): ', 'standing inverted relative to the North Pole, the crescent appears lit on the left, shaped like a "C"!'],
    eq: ['Near Equator & Tropics (e.g. Dakar, Makkah): ', 'the Moon climbs vertically and the crescent often rests like a "boat" cradled on the horizon (lit from below or above).'],
    b2: ['2.2. Exact optical rendering: ', 'fusing parallactic angle and solar direction (Meeus Ch. 48), Wal-Asr dynamically rotates the NASA view to faithfully mirror what your naked eye or telescope sees from the ground.'],
    s3: '3. Why crescent visibility depends on the place:',
    c1: ['3.1. Sunset does not happen at the same instant everywhere: ', 'the crescent is seen just after sunset, which comes later toward the west. Each place therefore looks at the Moon at a different moment: further west it is older, farther from the Sun and slightly more illuminated.'],
    c2: ['3.2. The illuminated fraction does not say whether the Moon can be seen: ', 'it must also be above the horizon, high enough and far enough from the Sun to stand out against the still-bright sky after sunset (altitude, elongation, crescent width).'],
    c3: ['3.3. The place changes the viewing angle: ', 'Earth is round, so latitude changes the angle between the horizon and the ecliptic, the Moon’s height and the length of twilight. Lunar parallax also shifts the Moon slightly as seen from the ground and changes the elongation from one place to another: the illuminated fraction barely moves, but this small difference matters in the visibility criteria.'],
    c4: ['3.4. What this means for Makkah: ', 'no visibility at Makkah does not guarantee none elsewhere. If the conjunction happens just after sunset in Makkah, the Moon is too young to be seen there, while further west (West Africa, the Americas) it may already be old enough at sunset. In practice, if the crescent is visible at Makkah it is generally visible further west the same evening; this is not absolute, because the sunset offset depends on latitude.'],
  },
  ar: {
    toggle: 'المنظور والسطح', hide: 'إخفاء الشرح',
    s1: '١. ما هو متطابق تماماً في جميع أنحاء الأرض في نفس اللحظة :',
    a1: ['١.١. النسبة المضيئة : ', 'نفس النسبة المئوية للسطح المضاء مرئية في آن واحد من أي نقطة على وجه الأرض.'],
    a2: ['١.٢. المناطق الجغرافية القمرية المضاءة : ', 'نظراً للدوران المتزامن للقمر مع الأرض، فإنه يقابلنا بالوجه نفسه دائماً. خط شروق الشمس وغروبها على سطحه يمر بالضبط فوق نفس الفوهات والبحار (مثل بحر الشدائد Mare Crisium) في نفس اللحظة.'],
    s2: '٢. ما الذي يختلف حسب موقع الراصد (الموقع المحلي مقابل الكعبة المشرفة) :',
    b1: ['٢.١. زاوية النظر إلى السماء (زاوية اختلاف المنظر η) : ', 'الأرض كروية. راصدان في موقعين مختلفين خطاً وعرضاً لا يشتركان في نفس "الأعلى" (سمت الرأس يتجه بشكل مختلف في الفضاء).'],
    ex: 'المثال الأوضح هو المقارنة بين نصفي الكرة الأرضية :',
    n: ['في النصف الشمالي (مثل أوروبا) : ', 'يظهر الهلال المتزايد مضاءً من اليمين على شكل حرف «D».'],
    sh: ['في النصف الجنوبي (مثل جنوب إفريقيا وأستراليا) : ', 'نظراً لانقلاب الرأس بالنسبة للقطب الشمالي، يظهر نفس الهلال في نفس اللحظة مضاءً من اليسار على شكل حرف «C»!'],
    eq: ['قرب خط الاستواء والمدارين (مثل دكار ومكة المكرمة) : ', 'يصعد القمر عمودياً ويبدو الهلال كـ«زورق» مستلقٍ فوق الأفق (مضاءً من الأسفل أو من الأعلى).'],
    b2: ['٢.٢. المحاكاة البصرية الدقيقة : ', 'بدمج زاوية اختلاف المنظر والاتجاه نحو الشمس (Meeus Ch. 48)، يدير تطبيق والعصر صورة ناسا ديناميكياً لتطابق تماماً ما تراه عينك المجردة أو تلسكوبك في السماء المحلية.'],
    s3: '٣. لماذا تختلف رؤية الهلال من مكان إلى آخر :',
    c1: ['٣.١. وقت الغروب ليس واحداً في كل مكان : ', 'يُرصد الهلال بعد غروب الشمس مباشرة، والغروب يتأخر كلما اتجهنا غرباً. فكل مكان ينظر إلى القمر في لحظة مختلفة: في الغرب يكون عمره أكبر، وأبعد عن الشمس، ونسبته المضاءة أكبر قليلاً.'],
    c2: ['٣.٢. النسبة المضيئة لا تكفي لرؤية القمر : ', 'يلزم أيضاً أن يكون فوق الأفق، وأن يكون عالياً وبعيداً عن الشمس بما يكفي ليظهر في سماء ما تزال مضيئة بعد الغروب (الارتفاع، الاستطالة، عرض الهلال).'],
    c3: ['٣.٣. الموقع يغيّر زاوية النظر : ', 'الأرض كروية، فخط العرض يغيّر الزاوية بين الأفق ومسار الشمس، وارتفاع القمر، ومدة الشفق. كما أن اختلاف منظر القمر يزيح موضعه قليلاً ويغيّر الاستطالة من مكان إلى آخر؛ والنسبة المضيئة تكاد لا تتغير لكن هذا الفارق الصغير مؤثر في معايير الرؤية.'],
    c4: ['٣.٤. نتيجة بالنسبة لمكة المكرمة : ', 'انعدام الرؤية في مكة المكرمة لا يعني انعدامها في أماكن أخرى. إذا وقع الاقتران بعد غروب الشمس مباشرة في مكة، يكون القمر فتياً جداً هناك، بينما قد يكون في الغرب (غرب إفريقيا، الأمريكتان) قد بلغ عمراً كافياً عند الغروب. وعملياً، إذا رُئي الهلال في مكة فغالباً ما يُرى غرباً في المساء نفسه؛ وهذا غير مطلق لأن فارق الغروب يتوقف على خط العرض.'],
  },
} as const;
