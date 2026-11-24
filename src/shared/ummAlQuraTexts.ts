// Généré par scripts/sync.mjs depuis SaudiUmmAlQuraCard.tsx : ne pas modifier à la main.
import { toArabicDigits } from './i18n/translations';

export const UAQ_TEXTS = {
  fr: {
    cardBadge: 'تقويم أم القرى · KACST',
    cardTitle: 'CALCUL DU MOIS LUNAIRE · OUMM AL-QURA',
    cardSub: 'Algorithme officiel du Royaume d’Arabie Saoudite',
    annualTitle: 'Résultats et simulations',
    annualSub: 'Passés, en cours et à venir',
    totalDaysLabel: 'Durée totale',
    daysUnit: 'jours',
    meccaDatum: 'Réf : Ste Kaaba, La Mecque',
    meccaCoords: '21°25\'21" N, 39°49\'34" E · Alt. 277 m',
    activeHijriLabel: 'Date hégirienne active calculée',
    monthExamTitle: 'Examen astronomique du 29ᵉ jour',
    monthExamSub: 'Évaluation des 2 critères officiels au coucher du soleil',
    conjunctionLabel: 'Conjonction géocentrique',
    conjunctionSub: 'Alignement Terre-Lune-Soleil',
    sunsetMeccaLabel: 'Coucher du soleil',
    moonsetMeccaLabel: 'Coucher de la lune',
    condition1Title: '1. Conjonction avant le coucher du soleil ?',
    condition2Title: '2. Lune couchée après le soleil ?',
    conditionYes: 'Oui',
    conditionNo: 'Non',
    lagLabel: 'Durée de présence (المكث)',
    lagAbove: 'min au-dessus de l’horizon',
    lagBelow: 'min sous l’horizon',
    verdict29Title: 'Mois de 29 jours confirmé',
    verdict29Desc: 'Les deux critères étant validés au 29ᵉ soir, le nouveau mois commence dès le lendemain.',
    verdict30Title: 'Mois de 30 jours complets (إكمال العدة)',
    verdict30Desc: 'Le croissant n’étant pas au-dessus de l’horizon au coucher du soleil du 29ᵉ soir, le mois actuel compte 30 jours complets.',
    nextMonthLabel: 'Prochain mois lunaire',
    toggleLearnMore: 'Comprendre l’algorithme d’Oumm al-Qura',
    toggleCollapse: 'Masquer l’explication',
    explanationTitle: 'Origine et règles de l’algorithme d’Oumm al-Qura',
    explanationParagraph1:
      'Le calendrier d’Oumm al-Qura (تقويم أم القرى) est le calendrier officiel du Royaume d’Arabie Saoudite, élaboré et calculé en pure mécanique céleste par la Cité du Roi Abdelaziz pour les Sciences et les Technologies (KACST) à Riyad.',
    explanationParagraph2:
      'Depuis l’an 1423 H (2002), la règle officielle se base exclusivement sur les coordonnées de la Ste Kaaba à La Mecque. Pour qu’un nouveau mois commence après le 29ᵉ jour, deux conditions astronomiques cumulatives doivent être vérifiées au soir du 29ᵉ jour :',
    explanationRule1:
      '1. Conjonction géocentrique : La nouvelle lune astronomique doit naître strictement avant le coucher du soleil à La Mecque.',
    explanationRule2:
      '2. Coucher lunaire après le soleil : Le disque de la lune doit se coucher après le soleil à La Mecque (durée de présence > 0 minute).',
    explanationConclusion:
      'Si ces 2 critères sont validés, le mois compte 29 jours. Si l’un des deux fait défaut, le mois compte 30 jours, conformément au principe prophétique d’Ikmal al-\'Iddah (إكمال العدة ثلاثين يوماً).',
    courtClarificationTitle: 'Distinction officielle : Calcul astronomique KACST vs Décrets de la Cour Suprême',
    courtClarificationP1:
      'Pour 8 mois de l’année (mois civils), l’algorithme astronomique d’Oumm al-Qura (KACST) fait autorité officielle absolue dans l’administration et la vie civile saoudienne, sans aucune modification.',
    courtClarificationP2:
      'Pour les 4 mois sacrés et d’adoration (Chaabane, Ramadan, Chawwal/Aïd et Dhou al-Hijja/Hajj), la Cour Suprême du Royaume (المحكمة العليا) organise au soir du 29ᵉ jour une séance officielle d’observation oculaire du croissant (تحري الهلال).',
    courtClarificationP3:
      'Si la vision traditionnelle est validée et diffère du calcul astronomique, un décret royal est proclamé par l’Agence de Presse Saoudienne (SPA). La Cour Suprême ne disposant pas d’API informatique publique, Wal-Asr assure une transparence et une fiabilité totales à travers 3 mécanismes :',
    courtClarificationPillar1:
      '1. Calcul local autonome : L’application calcule à 100% hors-ligne la mécanique céleste exacte de KACST à La Mecque, sans dépendre d’aucun serveur.',
    courtClarificationPillar2:
      '2. Audit & synchronisation API en ligne : Dès qu’un réseau est disponible, l’application vérifie la conformité avec l’API officielle Oumm al-Qura (UAQ).',
    courtClarificationPillar3:
      '3. Ajustement utilisateur immédiat : En cas de décret exceptionnel de la Cour Suprême, vous pouvez ajuster manuellement la date (±1 ou ±2 jours) dans les Paramètres de Wal-Asr, sans attendre aucune mise à jour.',
    makkahTimeSuffix: '(UTC+3)',

    // Audit & Autorités Saoudiennes
    auditSectionTitle: 'AUDIT DE CONFORMITÉ · COUR SUPRÊME SAOUDIENNE',
    auditSectionSub: 'Contrôle des décrets officiels et vérification des rectifications de visibilité',
    auditOfficialLabel: 'Audit officiel :',
    auditOfficialMatch: '100% conforme KACST',
    auditApiLabel: 'Vérification API UAQ :',
    auditApiVerified: 'Conforme et validé (0 j)',
    auditApiOffset: (d: number) => `Décret actif (${d > 0 ? '+' : ''}${d} j)`,
    auditApiLocal: 'Mécanique KACST autonome',
    auditUserOffsetLabel: 'Ajustement manuel :',
    auditUserOffsetVal: (d: number) => `${d > 0 ? '+' : ''}${d} jour(s)`,
    rectificationLabel: 'Rectification officielle par vision traditionnelle ?',
    noRectification: 'AUCUNE · Conforme à 100% au calcul astronomique KACST',
    sessionLabel: 'Séance d’observation du croissant',
    statusPast: 'Mois écoulé',
    statusCurrent: 'Mois actif',
    statusUpcoming: 'À venir',

    // Tableau Annuel
    annualTableToggle: 'Tableau récapitulatif des 12 mois de l’année',
    annualTableHide: 'Masquer le tableau annuel',
    tableColMonth: 'Mois',
    tableColDays: 'Durée',
    tableColLag: 'Séjour',
    tableColDates: 'Période grégorienne',
    tableColStatus: 'Statut officiel',
    selectMonthHint: 'Touchez un mois ci-dessus pour inspecter ses résultats astronomiques et son audit légal',
  },
  ar: {
    cardBadge: 'تقويم أم القرى · KACST',
    cardTitle: 'حساب بداية الشهر القمري · تقويم أم القرى',
    cardSub: 'الخوارزمية الرسمية المعتمدة في المملكة العربية السعودية',
    annualTitle: 'النتائج والمحاكاة',
    annualSub: 'المنقضية، الحالية والقادمة',
    totalDaysLabel: 'المدة الإجمالية',
    daysUnit: 'يوماً',
    meccaDatum: 'المرجع الفلكي : الكعبة المشرفة، مكة المكرمة',
    meccaCoords: '٢١° ٢٥\' ٢١" شمالاً، ٣٩° ٤٩\' ٣٤" شرقاً · ارتفاع ٢٧٧ م',
    activeHijriLabel: 'التاريخ الهجري المحسوب في الوقت الفعلي',
    monthExamTitle: 'فحص معيار ليلة التاسع والعشرين',
    monthExamSub: 'تقييم شرطي دخول الشهر القمري عند غروب الشمس',
    conjunctionLabel: 'الاقتران المركزي',
    conjunctionSub: 'ولادة الهلال الفلكية',
    sunsetMeccaLabel: 'غروب الشمس',
    moonsetMeccaLabel: 'غروب القمر',
    condition1Title: '١. هل حدث الاقتران الفلكي قبل غروب الشمس؟',
    condition2Title: '٢. هل يغرب القمر بعد غروب الشمس؟',
    conditionYes: 'نعم',
    conditionNo: 'لا',
    lagLabel: 'مكث الهلال (المكث)',
    lagAbove: 'دقيقة فوق الأفق بعد الغروب',
    lagBelow: 'دقيقة تحت الأفق (غرب قبل الشمس)',
    verdict29Title: 'ثبوت دخول الشهر الجديد · ٢٩ يوماً',
    verdict29Desc: 'بما أن الهلال وُلد قبل الغروب وغرب بعد الشمس، يدخل الشهر القمري الجديد ابتداءً من الغد.',
    verdict30Title: 'إكمال العدة ثلاثين يوماً · ٣٠ يوماً',
    verdict30Desc: 'لعدم تحقق شرط مكث الهلال فوق الأفق عند غروب شمس ليلة الـ ٢٩، يتم الشهر الحالي ثلاثين يوماً كاملاً.',
    nextMonthLabel: 'الشهر القمري التالي',
    toggleLearnMore: 'شرح خوارزمية ومعايير تقويم أم القرى',
    toggleCollapse: 'طي الشرح والتفاصيل',
    explanationTitle: 'المرجعية الفقهية والفلكية لتقويم أم القرى',
    explanationParagraph1:
      'تقويم أم القرى هو التقويم الرسمي المعتمد في المملكة العربية السعودية، وتتولى حسابه وإصداره مدينة الملك عبد العزيز للعلوم والتقنية (KACST) بالرياض بالتعاون مع لجنة تحري الأهلة وهيئة كبار العلماء.',
    explanationParagraph2:
      'ابتداءً من عام ١٤٢٣ هـ (٢٠٠٢ م)، اعتمدت المملكة المعيار الفلكي الدقيق التالي المبني حصرياً على إحداثيات الكعبة المشرفة بمكة المكرمة (خط عرض ٢١° ٢٥\' شمالاً، خط طول ٣٩° ٤٩\' شرقاً) في اليوم التاسع والعشرين من كل شهر قمري:',
    explanationRule1:
      '١. ولادة الهلال (الاقتران المركزي) : أن يحدث الاقتران الفلكي بين الشمس والقمر والأرض قبل غروب شمس ذلك اليوم في مكة المكرمة.',
    explanationRule2:
      '٢. غروب القمر بعد الشمس (المكث) : أن يغرب القمر بعد غروب الشمس في مكة المكرمة ولو بدقيقة واحدة (أي أن يكون الهلال فوق الأفق عند الغروب).',
    explanationConclusion:
      'فإذا تحقق الشرطان معاً، يكون اليوم التالي هو غرة الشهر الجديد ويعد الشهر ٢٩ يوماً. وإذا تخلف أحد الشرطين، يتم الشهر ثلاثين يوماً تطبيقاً للهدي النبوي الشريف: «فإن غُمَّ عليكم فأكملوا العدة ثلاثين».',
    courtClarificationTitle: 'إيضاح هام للمستخدم : الحساب الفلكي والبيانات القضائية للمحكمة العليا',
    courtClarificationP1:
      'خلال ٨ أشهر من السنة (الشهور المدنية الإدارية)، يعتمد تقويم أم القرى الصادر عن مدينة الملك عبد العزيز للعلوم والتقنية (KACST) كمرجع رسمي ملزم ومطلق دون أي تعديل.',
    courtClarificationP2:
      'أما في الشهور التعبدية الأربعة (شعبان، رمضان، شوال وعيد الفطر، وذو الحجة وموسم الحج)، فتنعقد المحكمة العليا بالمملكة مساء ليلة ٢٩ لتحري الرؤية البصرية بالعين والمراصد.',
    courtClarificationP3:
      'وعند ثبوت الرؤية الشرعية بخلاف الحساب، يصدر بيان ملكي عبر وكالة الأنباء السعودية (واس). وحيث إن المحكمة لا توفر واجهة برمجية (API) مباشرة، يضمن تطبيق «والعصر» الموثوقية التامة عبر ٣ ركائز :',
    courtClarificationPillar1:
      '١. حساب فلكي محلي مستقل : يعمل التطبيق دون إنترنت بحساب ميكانيكا الفلك الدقيقة المعتمدة من KACST في مكة المكرمة.',
    courtClarificationPillar2:
      '٢. مطابقة وتدقيق إلكتروني : عند توفر الإنترنت، يتحقق التطبيق تلقائياً مع واجهة تقويم أم القرى الرسمية (UAQ).',
    courtClarificationPillar3:
      '٣. تعديل يدوي مباشر : في حال صدر بيان استثنائي للمحكمة العليا، يمكنك تعديل التاريخ الهجري فوراً (±١ أو ±٢ يوم) من قائمة الإعدادات دون الحاجة لانتظار تحديث للتطبيق.',
    makkahTimeSuffix: '(UTC+3)',

    // Audit & Autorités Saoudiennes
    auditSectionTitle: 'المطابقة الشرعية · المحكمة العليا بالمملكة',
    auditSectionSub: 'التحقق من بيانات تحري الرؤية الرسمية والتثبت من عدم وجود تعديل',
    auditOfficialLabel: 'المطابقة الرسمية :',
    auditOfficialMatch: 'مطابق ١٠٠٪ دون تعديل',
    auditApiLabel: 'التدقيق المباشر (API) :',
    auditApiVerified: 'متطابق وموثق (٠ يوم)',
    auditApiOffset: (d: number) => `تعديل رسمي (${toArabicDigits(Math.abs(d))} يوم)`,
    auditApiLocal: 'الحساب الفلكي المحلي KACST',
    auditUserOffsetLabel: 'تعديل المستخدم :',
    auditUserOffsetVal: (d: number) => `${toArabicDigits(Math.abs(d))} يوم`,
    rectificationLabel: 'هل طرأ تعديل قضائي للرؤية التقليدية؟',
    noRectification: 'لا يوجد · تطابق تام ١٠٠٪ مع الحساب الفلكي لتقويم أم القرى',
    sessionLabel: 'جلسة تحري الهلال الشرعية',
    statusPast: 'شهر منقضٍ',
    statusCurrent: 'الشهر الحالي',
    statusUpcoming: 'قادم',

    // Tableau Annuel
    annualTableToggle: 'جدول ملخص شهور السنة الاثني عشر',
    annualTableHide: 'إخفاء جدول الشهور',
    tableColMonth: 'الشهر',
    tableColDays: 'العدة',
    tableColLag: 'المكث',
    tableColDates: 'الفترة الميلادية',
    tableColStatus: 'الحالة الرسمية',
    selectMonthHint: 'انقر على أي شهر أعلاه لفحص نتائجه الفلكية وبيانات مطابقته القضائية',
  },
  en: {
    cardBadge: 'Umm al-Qura · KACST',
    cardTitle: 'LUNAR MONTH CALCULATION · UMM AL-QURA',
    cardSub: 'Official algorithm of the Kingdom of Saudi Arabia',
    annualTitle: 'Results and simulations',
    annualSub: 'past, current and upcoming',
    totalDaysLabel: 'Total Length',
    daysUnit: 'days',
    meccaDatum: 'Ref: Holy Kaaba, Makkah',
    meccaCoords: '21°25\'21" N, 39°49\'34" E · Alt. 277 m',
    activeHijriLabel: 'Real-time Computed Hijri Date',
    monthExamTitle: '29th Evening Astronomical Test',
    monthExamSub: 'Evaluation of the 2 official sunset criteria',
    conjunctionLabel: 'Geocentric Conjunction',
    conjunctionSub: 'Astronomical New Moon',
    sunsetMeccaLabel: 'Sunset',
    moonsetMeccaLabel: 'Moonset',
    condition1Title: '1. Did conjunction occur before sunset?',
    condition2Title: '2. Does the Moon set after the Sun?',
    conditionYes: 'Yes',
    conditionNo: 'No',
    lagLabel: 'Crescent Lag Time (المكث)',
    lagAbove: 'min above horizon after sunset',
    lagBelow: 'min below horizon',
    verdict29Title: '29-Day Month Confirmed',
    verdict29Desc: 'Both criteria are met on the 29th evening: the new lunar month begins tomorrow.',
    verdict30Title: '30-Day Completed Month (Ikmal)',
    verdict30Desc: 'Crescent is not above the horizon at sunset on the 29th; the current month completes 30 full days.',
    nextMonthLabel: 'Next Lunar Month',
    toggleLearnMore: 'Understanding the Umm al-Qura Algorithm',
    toggleCollapse: 'Hide explanation',
    explanationTitle: 'Astronomical Rules of the Umm al-Qura Standard',
    explanationParagraph1:
      'The Umm al-Qura calendar is the official calendar of the Kingdom of Saudi Arabia, computed using celestial mechanics by King Abdulaziz City for Science and Technology (KACST) in Riyadh.',
    explanationParagraph2:
      'Since 1423 AH (2002 CE), the official criterion is computed exclusively for the coordinates of the Holy Kaaba in Makkah. For a new month to begin after the 29th day, two cumulative conditions must be verified at sunset on the 29th:',
    explanationRule1:
      '1. Geocentric Conjunction: The astronomical new moon must occur strictly before sunset in Makkah.',
    explanationRule2:
      '2. Moonset after Sunset: The Moon must set after the Sun sets in Makkah (lag time strictly > 0 minutes).',
    explanationConclusion:
      'When both criteria are met, the month has 29 days. If either fails, the month completes 30 full days (prophetic principle of Ikmal al-\'Iddah).',
    courtClarificationTitle: 'Official Transparency: KACST Astronomy vs. Supreme Court Judicial Decrees',
    courtClarificationP1:
      'For 8 months of the year (civil months), the Umm al-Qura astronomical algorithm by KACST serves as the absolute official benchmark across Saudi Arabia without deviation.',
    courtClarificationP2:
      'For the 4 religious observation months (Sha\'ban, Ramadan, Shawwal/Eid, and Dhu al-Hijjah/Hajj), the Saudi Supreme Court convenes on the 29th evening for visual sighting sessions (Tahari al-Hilal).',
    courtClarificationP3:
      'If traditional sighting is corroborated and differs from the astronomical criterion, an official royal decree is published via the Saudi Press Agency (SPA). Since the Supreme Court has no public API, Wal-Asr ensures full accuracy and transparency through three pillars:',
    courtClarificationPillar1:
      '1. Autonomous Local Computation: 100% offline celestial mechanics following KACST Mecca standards without third-party server dependency.',
    courtClarificationPillar2:
      '2. Online API Audit & Sync: When connected, the app verifies against the official Umm al-Qura (UAQ) API to detect official shifts.',
    courtClarificationPillar3:
      '3. Instant User Adjustment: Should a royal decree alter the date, you can manually offset the Hijri date (±1 or ±2 days) in Wal-Asr Settings instantly.',
    makkahTimeSuffix: '(UTC+3)',

    // Audit & Autorités Saoudiennes
    auditSectionTitle: 'COMPLIANCE AUDIT · SAUDI SUPREME COURT',
    auditSectionSub: 'Verification of official sighting decrees and rectification status',
    auditOfficialLabel: 'Official Audit:',
    auditOfficialMatch: '100% KACST match',
    auditApiLabel: 'Live API Audit:',
    auditApiVerified: 'Verified Match (0 d)',
    auditApiOffset: (d: number) => `Official Decree (${d > 0 ? '+' : ''}${d} d)`,
    auditApiLocal: 'Local KACST Mechanics',
    auditUserOffsetLabel: 'User Offset:',
    auditUserOffsetVal: (d: number) => `${d > 0 ? '+' : ''}${d} day(s)`,
    rectificationLabel: 'Official traditional sighting rectification?',
    noRectification: 'NONE · 100% aligned with KACST astronomical calculation',
    sessionLabel: 'Crescent sighting session',
    statusPast: 'Past month',
    statusCurrent: 'Active month',
    statusUpcoming: 'Upcoming',

    // Tableau Annuel
    annualTableToggle: 'Full 12-Month Year Summary Table',
    annualTableHide: 'Hide summary table',
    tableColMonth: 'Month',
    tableColDays: 'Length',
    tableColLag: 'Lag',
    tableColDates: 'Gregorian Period',
    tableColStatus: 'Official Status',
    selectMonthHint: 'Tap any month above to inspect its celestial telemetry and judicial audit',
  },
};
