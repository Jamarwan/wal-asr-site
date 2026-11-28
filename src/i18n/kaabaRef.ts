// Textes FR / EN / AR du panneau « La Ste Kaaba · point de référence du calendrier universel » (repris de l'application, KaabaUniversalCalendarCard).
export type KaabaIcon = 'cube' | 'globe' | 'moon' | 'compass';
export interface KaabaVerse { ar: string; tr?: string; ref: string }
export interface KaabaSection { icon: KaabaIcon; title: string; verses: KaabaVerse[]; lead?: string; bullets: [string, string][] }
export interface KaabaRef {
  head: string; lead: string; sub: string; sections: KaabaSection[];
  summary: { title: string; lead: string; items: [string, string][] };
}

const V = {
  maida: '﴿ جَعَلَ اللَّهُ الْكَعْبَةَ الْبَيْتَ الْحَرَامَ قِيَامًا لِّلنَّاسِ وَالشَّهْرَ الْحَرَامَ وَالْهَدْيَ وَالْقَلَائِدَ ﴾',
  imran: '﴿ إِنَّ أَوَّلَ بَيْتٍ وُضِعَ لِلنَّاسِ لَلَّذِي بِبَكَّةَ مُبَارَكًا وَهُدًى لِّلْعَالَمِينَ ﴾',
  umm: '﴿ وَلِتُنذِرَ أُمَّ الْقُرَىٰ وَمَنْ حَوْلَهَا ﴾',
  ahilla: '﴿ يَسْأَلُونَكَ عَنِ الْأَهِلَّةِ ۖ قُلْ هِيَ مَوَاقِيتُ لِلنَّاسِ وَالْحَجِّ ﴾',
  tawba: '﴿ إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ خَلَقَ السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ ۚ ذَٰلِكَ الدِّينُ الْقَيِّمُ ﴾',
  qibla: '﴿ وَمِنْ حَيْثُ خَرَجْتَ فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ ۚ وَحَيْثُ مَا كُنتُمْ فَوَلُّوا وُجُوهَكُمْ شَطْرَهُ ﴾',
};
const ar = (s: string) => `⁦${s}⁩`;

export const KAABA_REF_TXT: Record<'fr' | 'en' | 'ar', KaabaRef> = {
  fr: {
    head: 'LA STE KAABA · POINT DE RÉFÉRENCE DU CALENDRIER UNIVERSEL',
    lead: 'La Ste Kaaba (La Mecque / Oumm al-Qourâ) constitue le point de référence central et universel pour l’orientation temporelle (le calendrier hégirien) de toutes les localisations sur Terre, tel qu’établi par un faisceau convergent de versets coraniques.',
    sub: 'Bien que le St Coran n’utilise pas le terme moderne de « méridien zéro », il établit des principes théologiques, spatiaux et temporels qui lient indissociablement la mesure du temps lunaire au sanctuaire de La Mecque.',
    sections: [
      { icon: 'cube', title: '1. La Ste Kaaba désignée comme pilier régulateur universel',
        verses: [
          { ar: V.maida, tr: '« Allah a institué la Ste Kaaba, la Maison sacrée, comme un lieu de rassemblement pour les gens. (Il a institué) le mois sacré, l’offrande (d’animaux,) et les guirlandes... »', ref: '(Sourate Al-Mā’idah 5:97)' },
          { ar: V.imran, tr: '« La première Maison qui ait été édifiée pour les gens, c’est bien celle de Bakka (la Mecque) bénie et une bonne direction pour l’univers. »', ref: '(Sourate Āli ’Imrān 3:96)' },
        ],
        lead: 'L’argument déductif :',
        bullets: [
          ['« Qiyāman lin-nās » : ', 'désigne ce par quoi les affaires spirituelles, temporelles et communautaires de tous les êtres humains trouvent leur consistance et leur ordre.'],
          ['Couplage Ste Kaaba / Mois Sacré : ', 'le verset associe dans une même proposition la Ste Kaaba (le lieu) et le Mois Sacré (le temps), confirmant la Ste Kaaba comme pivot régulateur du calendrier divin.'],
        ] },
      { icon: 'globe', title: '2. La Mecque qualifiée de « Mère des Cités » (Oumm al-Qurā)',
        verses: [{ ar: V.umm, tr: '« ... afin que tu avertisses la Mère des Cités (la Mecque) et les gens tout autour. »', ref: '(Sourate Al-An’ām 6:92 & Ach-Chūrā 42:7)' }],
        bullets: [
          ['Désignation matricielle (« Oumm ») : ', 'en langue arabe, « Oumm » désigne la matrice, la racine originelle et le point d’attache central auquel tous les éléments périphériques se rattachent.'],
          ['« Tout ce qui gravite autour d’elle » : ', 'englobe la planète entière ; La Mecque étant la métropole matricielle, elle est le repère d’origine naturel pour synchroniser les cités réparties sur le globe.'],
        ] },
      { icon: 'moon', title: '3. Le lien structurel entre les croissants et le Hajj',
        verses: [
          { ar: V.ahilla, tr: '« Ils t’interrogent sur les nouvelles lunes - Dis: “Elles servent aux gens pour compter le temps, et aussi pour le hajj [pèlerinage]”. »', ref: '(Sourate Al-Baqarah 2:189)' },
          { ar: V.tawba, tr: '« Le nombre de mois, auprès d’Allah, est de douze [mois], dans la prescription d’Allah, le jour où Il créa les cieux et la terre. Quatre d’eux sont sacrés: telle est la religion droite... »', ref: '(Sourate At-Tawbah 9:36)' },
        ],
        bullets: [['Unicité d’Arafat et du Hajj : ', 'le Hajj et le Jour d’Arafat (9 Dhou al-Hijja) ont lieu un jour unique sur Terre, déterminé par la lune de La Mecque. Si le mois du pèlerinage est synchronisé mondialement sur La Mecque, les 12 mois de l’année suivent cette même trame.']] },
      { icon: 'compass', title: '4. L’analogie Espace / Temps : La Qibla universelle',
        verses: [{ ar: V.qibla, tr: '« Et d’où que tu sortes, tourne ton visage vers la Mosquée sacrée. Et où que vous soyez, tournez-y vos visages... »', ref: '(Sourate Al-Baqarah 2:149-150)' }],
        bullets: [['L’analogie théologique (Qiyās) : ', 'de même qu’Allah a unifié l’orientation spatiale de tous les croyants vers la Ste Kaaba (où que vous soyez), faire de ce même pôle le référentiel calendaire commun préserve l’unité temporelle de la communauté.']] },
    ],
    summary: {
      title: 'EN RÉSUMÉ · APPLICATION CONTEMPORAINE (OUMM AL-QOURÂ)',
      lead: 'Ces principes coraniques se matérialisent dans le standard astronomique officiel d’Oumm al-Qura (KACST) :',
      items: [
        ['Coordonnées de la Ste Kaaba : ', '(21°25\'21" N, 39°49\'34" E) comme méridien de calcul mondial.'],
        ['Critères au coucher du soleil à La Mecque : ', 'conjonction avant le coucher du soleil et lune couchée après le soleil à l’horizon mecquois.'],
        ['Unité des horizons (Ittihād al-Matāli’) ', 'faisant de La Mecque le pivot de synchronisation mondial pour tous les musulmans.'],
      ],
    },
  },
  en: {
    head: 'THE HOLY KAABA · UNIVERSAL HIJRI CALENDAR REFERENCE',
    lead: 'The Holy Quran establishes that the Holy Kaaba (Makkah / Umm al-Qura) serves as the central, universal reference point for the Hijri calendar worldwide, through a convergent framework of divine verses.',
    sub: 'While the Holy Quran does not employ the modern term "prime meridian", it establishes theological, spatial, and temporal foundations that inextricably unite lunar calendar reckoning with the sanctuary of Makkah.',
    sections: [
      { icon: 'cube', title: '1. The Holy Kaaba: Universal Regulating Pillar for Humanity',
        verses: [
          { ar: V.maida, tr: '« Allah has made the Holy Kaaba, the Sacred House, an establishment (qiyāman) for the people, and [likewise] the sacred month, the sacrificial offering, and the garlands... »', ref: '(Sourate Al-Mā’idah 5:97)' },
          { ar: V.imran, tr: '« Indeed, the first House [of worship] established for mankind was that at Bakkah (Makkah) - blessed and a guidance for the worlds. »', ref: '(Sourate Āli ’Imrān 3:96)' },
        ],
        lead: 'Deductive Insight:',
        bullets: [
          ['“Qiyāman lin-nās”: ', 'designates that which sustains and harmonizes religious and temporal affairs for all of humanity.'],
          ['Holy Kaaba coupled with the Sacred Month: ', 'Allah united the Holy Kaaba (space) and the Sacred Month (time) in the same verse, confirming the Holy Kaaba as the anchor of temporal order.'],
        ] },
      { icon: 'globe', title: '2. Makkah as the "Mother of Cities" (Umm al-Qura)',
        verses: [{ ar: V.umm, tr: '« ... that you may warn the Mother of Cities [Makkah] and those around it. »', ref: '(Sourate Al-An’ām 6:92 & Ach-Chūrā 42:7)' }],
        bullets: [
          ['Significance of "Umm" (Mother): ', 'signifies the origin, matrix, and primary anchor to which everything peripheral returns.'],
          ['"Those around it": ', 'encompasses the entire globe; as the mother city, Makkah serves as the primary reference meridian to synchronize all surrounding lands.'],
        ] },
      { icon: 'moon', title: '3. Structural Link: Lunar Crescents and the Hajj',
        verses: [
          { ar: V.ahilla, tr: '« They ask you about the new moons. Say: "They are measurements of time for the people and for Hajj." »', ref: '(Sourate Al-Baqarah 2:189)' },
          { ar: V.tawba, tr: '« Indeed, the number of months with Allah is twelve [lunar] months in the register of Allah [from] the day He created the heavens and the earth; of these, four are sacred. That is the correct religion... »', ref: '(Sourate At-Tawbah 9:36)' },
        ],
        bullets: [['Unicity of Hajj and Arafah: ', 'the Hajj and the Day of Arafah (9th Dhul-Hijjah) can occur on only one single day on Earth, anchored to Makkah. If the pilgrimage month is globally bound to Makkah, the entire 12-month cycle naturally follows this same axis.']] },
      { icon: 'compass', title: '4. Space & Time Analogy: The Universal Qibla',
        verses: [{ ar: V.qibla, tr: '« And from wherever you go out [for prayer], turn your face toward al-Masjid al-Haram. And wherever you [believers] may be, turn your faces toward it... »', ref: '(Sourate Al-Baqarah 2:149-150)' }],
        bullets: [['The Spatial / Temporal Analogy: ', 'just as Allah unified spatial orientation for all believers towards the Holy Kaaba (wherever you may be), unifying temporal reckoning around that same axis fulfills collective harmony.']] },
    ],
    summary: {
      title: 'SUMMARY & APPLICATION: UMM AL-QURA CALENDAR',
      lead: 'This Quranic foundation materializes in the official astronomical Umm al-Qura standard (KACST):',
      items: [
        ['Geodetic Holy Kaaba Datum: ', '(21°25\'21" N, 39°49\'34" E) serve as the global meridian of computation.'],
        ['Astronomical Dual Criteria: ', 'Geocentric conjunction before sunset in Makkah, and moonset after sunset on Makkah horizon.'],
        ['Universal Matla’ (Unity of Horizons): ', 'establishes Makkah as the unifying temporal axis for the worldwide Ummah.'],
      ],
    },
  },
  ar: {
    head: 'الكعبة المشرفة · المرجع العالمي للتقويم الهجري',
    lead: 'تُبيّن نصوص القرآن الكريم أن الكعبة المشرفة (مكة المكرمة / أم القرى) هي نقطة المرجع المركزية والعالمية للتقويم الهجري لكافة بقاع الأرض، من خلال منظومة متكاملة من الآيات.',
    sub: 'ورغم أن القرآن الكريم لا يستعمل المصطلح المعاصر "خط الزوال الصفري"، إلا أنه يقرر أصولاً تشريعية وكونية تربط ربطاً وثيقاً بين حساب الشهور القمرية وحرم مكة المكرمة.',
    sections: [
      { icon: 'cube', title: '١. الكعبة المشرفة : قيام وركيزة جامعة للناس زماناً ومكاناً',
        verses: [
          { ar: V.maida, ref: `(سورة المائدة ${ar('٥:٩٧')})` },
          { ar: V.imran, ref: `(سورة آل عمران ${ar('٣:٩٦')})` },
        ],
        lead: 'الاستنباط الشرعي والكوني :',
        bullets: [
          ['«قياماً للناس» : ', 'يدل على ما تقوم به مصالح الناس وتستقيم به أمور دينهم ودنياهم لكافة البشرية بلا تفريق.'],
          ['اقتران الكعبة المشرفة بالشهر الحرام : ', 'قرن الله الكعبة المشرفة (المكان) بالشهر الحرام (الزمان) في آية واحدة، تأكيداً على أن الكعبة المشرفة مرجع للانتظام الزماني كما هي مركز للتوجه المكاني.'],
        ] },
      { icon: 'globe', title: '٢. مكة المكرمة « أم القرى » : قطب ومركز ما حولها',
        verses: [{ ar: V.umm, ref: `(سورة الأنعام ${ar('٦:٩٢')} والشورى ${ar('٤٢:٧')})` }],
        bullets: [
          ['دلالة «الأم» في لسان العرب : ', 'الأم هي الأصل والمرجع والمركز الذي يتبعه ما سواه ويؤول إليه.'],
          ['«ومن حولها» : ', 'يشمل الأرض بأسرها؛ فإذا كانت مكة أم القرى ومركزها، فهي النقطة المرجعية الأولى لمزامنة سائر بقاع المعمورة.'],
        ] },
      { icon: 'moon', title: '٣. الأهلة والمواقيت : الارتباط الجوهري بالحج ومكة',
        verses: [
          { ar: V.ahilla, ref: `(سورة البقرة ${ar('٢:١٨٩')})` },
          { ar: V.tawba, ref: `(سورة التوبة ${ar('٩:٣٦')})` },
        ],
        bullets: [['خصوصية الحج وعرفة : ', 'الحج ويوم عرفة (٩ ذو الحجة) شعيرة لا تقبل التعدد ولا تتجزأ على بقاع الأرض، بل هي مرتبطة حصرياً بأفق مكة. فإذا كان توقيت هذا الشهر موحداً للعالم بمكة، فإن دورة شهور العام الـ ١٢ تتبع ذات المرجع.']] },
      { icon: 'compass', title: '٤. قياس الزمان على المكان : القبلة الجامعة حيثما كنتم',
        verses: [{ ar: V.qibla, ref: `(سورة البقرة ${ar('٢:١٤٩-١٥٠')})` }],
        bullets: [['القياس الشرعي بين التوجهين : ', 'كما وحّد الله وجهة المكان لكافة المسلمين حول الأرض نحو الكعبة المشرفة (حيثما كنتم)، فإن توحيد الميقات الزماني والتقويمي حول ذات المركز يحقق الوحدة الجامعة ويدرأ التفرق والتناقض.']] },
    ],
    summary: {
      title: 'خلاصة وتطبيق معاصر : تقويم أم القرى',
      lead: 'تتجسد هذه المنظومة في المعيار الفلكي والشرعي المعتمد لتقويم أم القرى (KACST) :',
      items: [
        ['إحداثيات الكعبة المشرفة : ', '(٢١° ٢٥\' ٢١" شمالاً، ٣٩° ٤٩\' ٣٤" شرقاً) تشكل خط المرجع المعتمد عالمياً للحساب.'],
        ['معيارا الدخول الفلكي : ', 'حدوث الاقتران المركزي قبل غروب الشمس بمكة، وغروب القمر بعدها بأفق مكة.'],
        ['اتحاد المطالع المكي : ', 'يجعل من مكة المكرمة محوراً جامعاً لوحدة المسلمين حول العالم في عباداتهم وتاريخهم.'],
      ],
    },
  },
};
