'use client';

import React, { useState, useRef } from 'react';
import type { Locale } from '@/i18n/config';
import './aboutAppSections.css';

interface AboutAppSectionsProps {
  locale: Locale;
}

export default function AboutAppSections({ locale }: AboutAppSectionsProps) {
  const isRTL = locale === 'ar';

  // Refs pour repositionner le scroll lors de la fermeture
  const vocationRef = useRef<HTMLDivElement>(null);
  const enginesRef = useRef<HTMLDivElement>(null);
  const cosmoRef = useRef<HTMLDivElement>(null);

  // États d'ouverture des 3 accordéons
  const [vocationOpen, setVocationOpen] = useState(false);
  const [enginesOpen, setEnginesOpen] = useState(false);
  const [cosmoOpen, setCosmoOpen] = useState(false);

  const handleClose = (ref: React.RefObject<HTMLDivElement | null>, setOpen: (v: boolean) => void) => {
    if (ref.current) {
      const targetY = ref.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, targetY), behavior: 'auto' });
    }
    setOpen(false);
  };

  // 1. Sourate Al-Asr (103)
  const asrArabic = 'وَالْعَصْرِ ﴿١﴾ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ﴿٢﴾ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ ﴿٣﴾';
  const asrTranslation =
    locale === 'en'
      ? '« By time, indeed, mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience. »'
      : '« Par le Temps ! L’homme est certes, en perdition, sauf ceux qui croient et accomplissent les bonnes œuvres, s’enjoignent mutuellement la vérité et s’enjoignent mutuellement l’endurance. »';
  const asrRef = locale === 'ar' ? 'سورة العصر · ١٠٣' : locale === 'en' ? 'Surah Al-ʿAsr · 103' : 'Sourate Al-ʿAsr · 103';

  // 2. Vocation & Convergence
  const vocationTitle =
    locale === 'ar' ? 'الرسالة والتقاء الأمة' : locale === 'en' ? 'CALLING & UNIVERSAL CONVERGENCE' : 'VOCATION & CONVERGENCE UNIVERSELLE';
  const collapseVocation =
    locale === 'ar' ? '▲ طي الرسالة والتقاء الأمة' : locale === 'en' ? '▲ Collapse Universal Calling' : '▲ Réduire la vocation universelle';

  const aliImranArabic =
    'وَٱعْتَصِمُوا۟ بِحَبْلِ ٱللَّهِ جَمِيعًۭا وَلَا تَفَرَّقُوا۟ ۚ وَٱذْكُرُوا۟ نِعْمَتَ ٱللَّهِ عَلَيْكُمْ إِذْ كُنتُمْ أَعْدَآءًۭ فَأَلَّفَ بَيْنَ قُلُوبِكُمْ فَأَصْبَحْتُم بِنِعْمَتِهِۦٓ إِخْوَٰنًۭا وَكُنتُمْ عَلَىٰ شَفَا حُفْرَةٍۢ مِّنَ ٱلنَّارِ فَأَنقَذَكُم مِّنْهَا ۗ كَذَٰلِكَ يُبَيِّنُ ٱللَّهُ لَكُمْ ءَايَٰتِهِۦ لَعَلَّكُمْ تَهْتَدُونَ ﴿١٠٣﴾';
  const aliImranTranslation =
    locale === 'en'
      ? '« In the name of Allah, the Entirely Merciful, the Especially Merciful »\n« And hold firmly to the rope of Allah all together and do not become divided. And remember the favor of Allah upon you - when you were enemies and He brought your hearts together and you became, by His favor, brothers. And you were on the edge of a pit of the Fire, and He saved you from it. Thus does Allah make clear to you His verses that you may be guided. »'
      : '« Au nom d’Allah, le Tout Miséricordieux, le Très Miséricordieux »\n« Et cramponnez-vous tous ensemble au «Habl» (câble) d’Allah et ne soyez pas divisés ; et rappelez-vous le bienfait d’Allah sur vous : lorsque vous étiez ennemis, c’est Lui qui réconcilia vos cœurs. Puis, par Son bienfait, vous êtes devenus frères. Et alors que vous étiez au bord d’un abîme de Feu, c’est Lui qui vous en a sauvés. Ainsi Allah vous montre Ses signes afin que vous soyez bien guidés. »';
  const aliImranRef = locale === 'ar' ? 'سورة آل عمران · ٣:١٠٣' : "Sourate Āli 'Imrān · 3:103";

  const resonanceTitle =
    locale === 'ar' ? 'دلالة رمزية عميقة' : locale === 'en' ? 'A Powerful Symbolic Resonance' : 'Une résonance symbolique forte';
  const resonanceBody =
    locale === 'ar'
      ? 'يحمل هذا الأمر الإلهي بالاعتصام ونبذ التفرق الرقم ١٠٣، في تناغم بديع مع رقم سورة العصر (١٠٣)!'
      : locale === 'en'
      ? 'This divine command for sacred unity bears verse number 103, echoing directly the number of Surah 103 (Al-Asr)!'
      : "Ce commandement divin à l'union sacrée porte le numéro 103, faisant écho direct au numéro de la Sourate 103 (Al-Asr) !";

  const vocationBody =
    locale === 'ar'
      ? 'يجسد هذا التوجيه القرآني رسالة «والعصر»: جمع شمل المؤمنين في وحدة العبادة بوضع أعلى معايير الدقة العلمية في خدمة مواقيت الصلاة وتدبر القرآن الكريم. وإذا كانت الكعبة المشرفة قد حسمت وحدة المكان للمسلمين عبر محور القبلة، فإن «والعصر» يسعى لتحقيق التقائهم في الزمان: تدارك أي تفاوت وتجاوز كل فرقة لتوحيد الأمة تحت ظلال تقويم هجري قمري واحد، متناغم مع أم القرى.'
      : locale === 'en'
      ? 'This verse perfectly embodies the calling of Wal-Asr: gathering believers in unified worship by putting the highest scientific accuracy at the service of prayer punctuality and Holy Quran contemplation. While the Holy Kaaba already seals the spatial unity of the faithful through the Qibla, Wal-Asr strives for their temporal convergence: bridging discrepancies and overcoming divisions to harmonize the community under the aegis of a single Hijri lunar calendar, attuned to the Mother of Cities (Umm al-Qurā).'
      : "Ce verset illustre parfaitement la vocation de Wal-Asr : rassembler les croyants dans l'unité de l'adoration en mettant la plus haute exactitude scientifique au service de la ponctualité des prières et de la méditation du Saint Coran. Si la Ste Kaaba scelle déjà l'unité spatiale des fidèles par la Qibla, Wal-Asr œuvre pour leur convergence temporelle : pallier tout décalage et surmonter toute division afin d'harmoniser la communauté sous l'égide d'un seul et même calendrier lunaire hégirien, au diapason de la Mère des Cités (Umm al-Qurā).";

  const yunusArabic =
    'قُلْ هَلْ مِن شُرَكَآئِكُم مَّن يَهْدِىٓ إِلَى ٱلْحَقِّ ۚ قُلِ ٱللَّهُ يَهْدِى لِلْحَقِّ ۗ أَفَمَن يَهْدِىٓ إِلَى ٱلْحَقِّ أَحَقُّ أَن يُتَّبَعَ أَمَّن لَّا يَهِدِّىٓ إِلَّآ أَن يُهْدَىٰ ۖ فَمَا لَكُمْ كَيْفَ تَحْكُمُونَ ﴿٣٥﴾';
  const yunusTranslation =
    locale === 'en'
      ? 'Say, "Are there of your \'partners\' any who guides to the truth?" Say, "Allah guides to the truth. So is He who guides to the truth more worthy to be followed or he who guides not unless he is guided? Then what is [wrong] with you - how do you judge?"'
      : "Dis: «Est-ce qu'il y a parmi vos associés un qui guide vers la vérité?» Dis: «C'est Allah qui guide vers la vérité. Celui qui guide vers la vérité est-il plus digne d'être suivi, ou bien celui qui ne se dirige qu'autant qu'il est lui-même dirigé? Qu'avez-vous donc? Comment jugez-vous ainsi?»";
  const yunusRef = locale === 'ar' ? 'سورة يونس · ١٠:٣٥' : 'Sourate Yunus · 10:35';

  const contextTitle =
    locale === 'ar' ? 'سياق الآية ودلالتها العقدية' : locale === 'en' ? 'Context & Scope of the Verse' : 'Contexte & Portée du Verset';
  const contextBody =
    locale === 'ar'
      ? 'يطرح هذا المقطع القرآني برهاناً عقلياً ومنطقياً قاطعاً:\n• فالذي يملك الحق ويهدي إليه سبحانه هو الأحق بالاتباع والطاعة المطلقة.\n• بخلاف المخلوقات والشركاء الذين لا يملكون لأنفسهم نفعاً ولا ضراً، بل هم مفتقرون إلى من يهديهم ولا يهتدون إلا بإرشاد غيرهم.'
      : locale === 'en'
      ? 'This passage poses a universal rhetorical and logical question:\n• The One who possesses the truth and guides others (Allah) has absolute priority to be followed and obeyed.\n• As opposed to any creature, idol, or strayed guide who is itself in need of guidance and incapable of finding its path without external help.'
      : "Ce passage pose une question rhétorique et logique universelle :\n• Celui qui possède la vérité et guide autrui (Allah) a la priorité absolue pour être suivi et obéi.\n• Par opposition à toute créature, idole ou guide égaré qui est lui-même dans le besoin d'être guidé et incapable de trouver sa voie sans aide extérieure.";

  // 3. Moteurs scientifiques
  const enginesTitle =
    locale === 'ar' ? 'المحركات العلمية والفلكية' : locale === 'en' ? 'SCIENTIFIC ENGINES & GEODESY' : 'MOTEURS SCIENTIFIQUES & GÉODÉSIE';
  const collapseEngines =
    locale === 'ar' ? '▲ طي المحركات العلمية' : locale === 'en' ? '▲ Collapse Scientific Engines' : '▲ Réduire les moteurs scientifiques';

  const engines = [
    {
      title: locale === 'ar' ? 'التقويم الفلكي المحلي' : locale === 'en' ? 'Local Astronomical Ephemeris' : 'Éphémérides Astronomiques Locales',
      desc:
        locale === 'ar'
          ? 'حسابات المدارات اللحظية: السمت، الارتفاع، أطوار القمر والشفق المدني والبحري والفلكي.'
          : locale === 'en'
          ? 'Real-time orbit calculations: azimuth, elevation, lunar phase & terminator, and civil/nautical/astronomical twilights.'
          : "Calculs d'orbites en temps réel : azimut, élévation, terminateur et phases de la Lune, ainsi que les crépuscules civils, nautiques et astronomiques.",
    },
    {
      title: locale === 'ar' ? 'مواقيت شرعية موثقة' : locale === 'en' ? 'Certified Islamic Timetable' : 'Horaires Islamiques Certifiés',
      desc:
        locale === 'ar'
          ? 'حساب شرعي دقيق للصلوات الخمس، الشروق، منتصف الليل والثلث الأخير لقيام الليل.'
          : locale === 'en'
          ? 'Certified calculations for all 5 daily prayers, Fajr dawn, Sunrise (Shuruk), Midnight, and the Last Third for Tahajjud.'
          : "Calcul certifié des 5 prières quotidiennes, de l'aube (Fajr), du lever du soleil (Shuruk), du milieu de la nuit et du dernier tiers pour Tahajjud.",
    },
    {
      title:
        locale === 'ar'
          ? 'تقويم أم القرى الفلكي المعتمد'
          : locale === 'en'
          ? 'Umm Al-Qura Lunar Calendar (KACST)'
          : 'Calendrier Lunaire Umm Al-Qura (KACST)',
      desc:
        locale === 'ar'
          ? 'الحساب الفلكي والجيوديسي المعتمد بالمملكة العربية السعودية (مدينة الملك عبدالعزيز KACST) والمرتبط بإحداثيات مكة المكرمة مع التحقق والمطابقة اللحظية.'
          : locale === 'en'
          ? 'Official Kingdom of Saudi Arabia astronomical engine (KACST) in direct alignment with the Holy Kaaba in Mecca, featuring dynamic verification and 12-month lunar cycle tracking.'
          : "Algorithme officiel du Royaume d'Arabie Saoudite (Cité du Roi Abdulaziz KACST) en droite ligne avec la Ste Kaaba à La Mecque, avec vérification dynamique et suivi des 12 cycles lunaires.",
    },
    {
      title: locale === 'ar' ? 'قبلة بمستشعرات WGS ٨٤' : locale === 'en' ? 'Sensor-Motor WGS 84 Qibla' : 'Qibla Sensori-motrice WGS 84',
      desc:
        locale === 'ar'
          ? 'حساب اتجاه الكعبة المشرفة بدائرة عظمى مدمجة مع مستشعرات الهاتف وتنبيه اهتزازي.'
          : locale === 'en'
          ? 'Great-circle bearing towards the Holy Kaaba fused with magnetometer and accelerometer sensors for haptic feedback.'
          : 'Cap grand-cercle vers la Ste Kaaba fusionné avec les capteurs magnétiques et accélérométriques pour un guidage tactile avec retour haptique.',
    },
  ];

  // 4. Cosmologie Coranique
  const cosmoTitle =
    locale === 'ar'
      ? 'المحور الكوني والشرعي · الزمان والمكان'
      : locale === 'en'
      ? 'QURANIC COSMOLOGY · SPACE & TIME'
      : 'COSMOLOGIE CORANIQUE · ESPACE & TEMPS';
  const collapseCosmo =
    locale === 'ar' ? '▲ طي المحور الكوني والشرعي' : locale === 'en' ? '▲ Collapse Quranic Cosmology' : '▲ Réduire la cosmologie coranique';

  const cosmoIntroLead =
    locale === 'ar'
      ? 'في القرآن الكريم، يعد الارتباط بين الاتجاه (المكان / القبلة) والوقت (الصلوات والدورات والأجرام الفلكية) من أعمق التوافقات الكونية والشرعية.'
      : locale === 'en'
      ? 'In the Holy Quran, the correlation between direction (space / Qibla) and time (hours, celestial cycles) is one of the most profound cosmological and theological correspondences.'
      : 'Dans le Saint Coran, la corrélation entre la direction (l’espace / la Qibla) et le temps (les heures, les cycles, les astres) est l’une des correspondances cosmologiques et théologiques les plus fascinantes.';
  const cosmoIntroSub =
    locale === 'ar'
      ? 'فالقرآن لا يفصل المكان عن الزمان: نفس الأجرام السماوية وظواهر الظلال هي التي تعين وقت الصلاة والوجهة التي يُتجه إليها.'
      : locale === 'en'
      ? 'The Quran never separates space from time: the exact same celestial bodies and shadow dynamics indicate both the prayer hour and the sacred direction to face.'
      : 'Le Coran ne sépare jamais l’espace du temps : ce sont les mêmes corps célestes et les mêmes phénomènes d’ombre qui indiquent à la fois l’heure de la prière et la direction vers laquelle se prosterner.';

  return (
    <div className="about-app-container" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* ── 1. CARTE SOURATE AL-ASR (103) ── */}
      <article className="surah-asr-card">
        <div className="verse-bismillah" style={{ marginBottom: 12 }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
        <div className="surah-asr-arabic">{asrArabic}</div>
        {locale !== 'ar' && <div className="surah-asr-translation">{asrTranslation}</div>}

        <footer className="surah-card-footer">
          <div className="surah-card-ref">
            <span>{asrRef}</span>
          </div>
        </footer>
      </article>

      {/* ── 2. ACCORDÉON : VOCATION & CONVERGENCE UNIVERSELLE ── */}
      <div ref={vocationRef}>
        <button
          type="button"
          className={`about-accordion-btn ${vocationOpen ? 'expanded' : ''}`}
          onClick={() => setVocationOpen(!vocationOpen)}
          aria-expanded={vocationOpen}
        >
          <div className="accordion-title-group">
            <span>{vocationTitle}</span>
          </div>
          <span className={`accordion-chevron ${vocationOpen ? 'open' : ''}`}>▼</span>
        </button>

        {vocationOpen && (
          <div className="about-accordion-content">
            {/* Verset 3:103 (Āli 'Imrān) */}
            <div className="verse-box gold-theme">
              <div className="verse-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
              <div className="verse-arabic">{aliImranArabic}</div>
              {locale !== 'ar' && (
                <div className="verse-translation" style={{ whiteSpace: 'pre-line' }}>
                  {aliImranTranslation}
                </div>
              )}
              <div className="verse-footer-row">
                <span className="verse-ref">{aliImranRef}</span>
              </div>
            </div>

            {/* Résonance symbolique forte */}
            <div className="callout-box">
              <div className="callout-header">
                <span>{resonanceTitle}</span>
              </div>
              <p className="callout-body">{resonanceBody}</p>
            </div>

            {/* Vocation de Wal-Asr */}
            <p className="lead-p">{vocationBody}</p>

            {/* Séparateur */}
            <div style={{ height: 1, backgroundColor: 'rgba(207, 174, 104, 0.25)', marginBlock: 4 }} />

            {/* Verset 10:35 (Yūnus) */}
            <div className="verse-box gold-theme">
              <div className="verse-bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
              <div className="verse-arabic">{yunusArabic}</div>
              {locale !== 'ar' && <div className="verse-translation">« {yunusTranslation} »</div>}
              <div className="verse-footer-row">
                <span className="verse-ref">{yunusRef}</span>
              </div>
            </div>

            {/* Contexte & portée */}
            <div className="callout-box">
              <div className="callout-header">
                <span>{contextTitle}</span>
              </div>
              <p className="callout-body" style={{ whiteSpace: 'pre-line' }}>
                {contextBody}
              </p>
            </div>

            <button type="button" className="btn-collapse-bottom" onClick={() => handleClose(vocationRef, setVocationOpen)}>
              {collapseVocation}
            </button>
          </div>
        )}
      </div>

      {/* ── 3. ACCORDÉON : MOTEURS SCIENTIFIQUES & GÉODÉSIE ── */}
      <div ref={enginesRef}>
        <button
          type="button"
          className={`about-accordion-btn ${enginesOpen ? 'expanded' : ''}`}
          onClick={() => setEnginesOpen(!enginesOpen)}
          aria-expanded={enginesOpen}
        >
          <div className="accordion-title-group">
            <span>{enginesTitle}</span>
          </div>
          <span className={`accordion-chevron ${enginesOpen ? 'open' : ''}`}>▼</span>
        </button>

        {enginesOpen && (
          <div className="about-accordion-content">
            <div className="engines-grid">
              {engines.map((e) => (
                <div key={e.title} className="engine-card">
                  <div className="engine-content">
                    <h3 className="engine-title">{e.title}</h3>
                    <p className="engine-desc">{e.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <button type="button" className="btn-collapse-bottom" onClick={() => handleClose(enginesRef, setEnginesOpen)}>
              {collapseEngines}
            </button>
          </div>
        )}
      </div>

      {/* ── 4. ACCORDÉON : COSMOLOGIE CORANIQUE · ESPACE & TEMPS ── */}
      <div ref={cosmoRef}>
        <button
          type="button"
          className={`about-accordion-btn ${cosmoOpen ? 'expanded' : ''}`}
          onClick={() => setCosmoOpen(!cosmoOpen)}
          aria-expanded={cosmoOpen}
        >
          <div className="accordion-title-group">
            <span>{cosmoTitle}</span>
          </div>
          <span className={`accordion-chevron ${cosmoOpen ? 'open' : ''}`}>▼</span>
        </button>

        {cosmoOpen && (
          <div className="about-accordion-content">
            {/* Introduction générale */}
            <div>
              <p className="lead-p" style={{ fontWeight: 600, marginBottom: 6 }}>
                {cosmoIntroLead}
              </p>
              <p className="lead-p" style={{ color: 'var(--muted)' }}>
                {cosmoIntroSub}
              </p>
            </div>

            {/* 1. L’Ombre et le Soleil */}
            <div className="cosmo-section">
              <div className="cosmo-header-row">
                <h4 className="cosmo-section-title">
                  {locale === 'ar'
                    ? '١. الظل والشمس : قياس الزمان ودلالة الاتجاه'
                    : locale === 'en'
                    ? '1. Shadow and Sun: Measuring Time to Reveal Direction'
                    : '1. L’Ombre et le Soleil : La mesure du temps qui révèle la direction'}
                </h4>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">
                  ﴿ أَلَمْ تَرَ إِلَىٰ رَبِّكَ كَيْفَ مَدَّ الظِّلَّ وَلَوْ شَاءَ لَجَعَلَهُ سَاكِنًا ثُمَّ جَعَلْنَا الشَّمْسَ عَلَيْهِ دَلِيلًا ۞ ثُمَّ قَبَضْنَاهُ إِلَيْنَا قَبْضًا يَسِيرًا ﴾
                </div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« Have you not considered your Lord - how He extends the shadow? And if He willed, He could have made it stationary. Then We made the sun for it an indicator (its guide); then We hold it in Our hand for a gentle grasping. »'
                      : '« N’as-tu pas vu comment ton Seigneur étend l’ombre ? S’Il avait voulu, certes, Il l’aurait faite immobile. Puis Nous lui fîmes du soleil son indice, puis Nous la saisissons [pour la ramener] vers Nous avec facilité. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة الفرقان ٢٥:٤٥-٤٦)' : '(Sourate Al-Furqān 25:45-46)'}
                  </span>
                </div>
              </div>

              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>{locale === 'ar' ? 'بالنسبة للوقت : ' : locale === 'en' ? 'For time: ' : 'Pour le temps : '}</strong>
                    {locale === 'ar'
                      ? 'طول الظل يحدد دخول وقت الظهر والعصر حسب المذهب الفقهي: مِثْل طول الشاخص عند الجمهور أو مِثْلَيْه عند الحنفية، مضافاً لفيء الزوال.'
                      : locale === 'en'
                      ? 'the shadow length determines the entry of Dhuhr and ’Asr according to calculation method: 1× object length in Standard method or 2× in Hanafi school, added to noon shadow.'
                      : 'la longueur de l’ombre détermine l’entrée des prières de Dhuhr et de ’Asr selon la méthode de calcul : 1 fois la taille de l’objet en méthode standard ou 2 fois pour l’école Hanafite, ajoutée à l’ombre du midi.'}
                  </div>
                </div>

                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>{locale === 'ar' ? 'بالنسبة للقبلة : ' : locale === 'en' ? 'For direction (Qibla): ' : 'Pour la direction (Qibla) : '}</strong>
                    {locale === 'ar'
                      ? 'محور الظل عند الزوال الشمسي يعين بدقة تامة خط الشمال-الجنوب الجغرافي.'
                      : locale === 'en'
                      ? 'the solar noon shadow axis indicates true geographical North-South.'
                      : 'l’axe de l’ombre à midi solaire indique l’axe Nord-Sud exact.'}
                  </div>
                </div>

                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>
                      {locale === 'ar'
                        ? 'ظاهرة التعامد الفلكية : '
                        : locale === 'en'
                        ? 'Astronomical Ta’āmud: '
                        : 'Le phénomène du Ta’āmud : '}
                    </strong>
                    {locale === 'ar'
                      ? 'مرتين كل عام (في ٢٧ أو ٢٨ مايو و١٥ أو ١٦ يوليو قرابة الساعة ١٢:١٨ و١٢:٢٧ بتوقيت مكة)، يتعامد مركز الشمس تماماً فوق الكعبة المشرفة؛ فيكون ظل أي شاخص في العالم متجهاً تماماً بعكس سمت القبلة.'
                      : locale === 'en'
                      ? 'Twice a year (around May 27/28 and July 15/16 at 12:18 and 12:27 Mecca time), the Sun reaches the exact zenith above the Holy Kaaba. Anywhere the Sun is visible, vertical shadows point precisely opposite to the Qibla.'
                      : 'Deux fois par an (autour du 27/28 mai et du 15/16 juillet vers 12h18 et 12h27 heure de La Mecque), le Soleil passe au zénith exact au-dessus de la Kaaba. L’ombre d’un bâton vertical indique alors exactement la direction opposée à la Qibla.'}
                  </div>
                </div>
              </div>
            </div>

            {/* 2. La fusion de l’espace et du temps */}
            <div className="cosmo-section">
              <div className="cosmo-header-row">
                <h4 className="cosmo-section-title">
                  {locale === 'ar'
                    ? '٢. وحدة المكان والزمان : المشرق والمغرب'
                    : locale === 'en'
                    ? '2. The Fusion of Space and Time: Al-Mashriq and Al-Maghrib'
                    : '2. La fusion de l’espace et du temps : Al-Mashriq et Al-Maghrib'}
                </h4>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">
                  ﴿ وَلِلَّهِ الْمَشْرِقُ وَالْمَغْرِبُ ۚ فَأَيْنَمَا تُوَلُّوا فَثَمَّ وَجْهُ اللَّهِ ﴾
                </div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« And to Allah belongs the East and the West. So wherever you [might] turn, there is the Face of Allah. »'
                      : '« A Allah seul appartiennent l’Est et l’Ouest. Où que vous vous tourniez, la Face (direction) d’Allah est donc là... »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة البقرة ٢:١١٥)' : '(Sourate Al-Baqarah 2:115)'}
                  </span>
                </div>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">
                  ﴿ قَدْ نَرَىٰ تَقَلُّبَ وَجْهِكَ فِي السَّمَاءِ ۖ فَلَنُوَلِّيَنَّكَ قِبْلَةً تَرْضَاهَا ۚ فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ ﴾
                </div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« We have certainly seen the turning of your face toward the heaven, and We will surely turn you to a qiblah with which you will be pleased. So turn your face toward al-Masjid al-Haram. »'
                      : '« Certes nous te voyons tourner le visage en tous sens dans le ciel. Nous te faisons donc orienter vers une direction qui te plaît. Tourne donc ton visage vers la Mosquée sacrée. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة البقرة ٢:١٤٤)' : '(Sourate Al-Baqarah 2:144)'}
                  </span>
                </div>
              </div>

              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    {locale === 'ar'
                      ? 'في لسان القرآن الكريم، لكلمتي المشرق والمغرب طبيعة مزدوجة لا تنفصم: فهما أوقات زمنية (الشروق والغروب)، وهما في نفس اللحظة اتجاهان جغرافيان (الشرق والغرب).'
                      : locale === 'en'
                      ? 'In Quranic Arabic, Al-Mashriq and Al-Maghrib share an inseparable dual nature: they are temporal moments (sunrise and sunset) and spatial directions (East and West).'
                      : 'En arabe coranique, Al-Mashriq et Al-Maghrib ont une double nature indissociable : ce sont des temps (l’aube et le crépuscule) et des directions spatiales (l’Est et l’Ouest).'}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Les Étoiles */}
            <div className="cosmo-section">
              <div className="cosmo-header-row">
                <h4 className="cosmo-section-title">
                  {locale === 'ar'
                    ? '٣. النجوم : ساعات الليل وبوصلة القبلة'
                    : locale === 'en'
                    ? '3. The Stars: Clocks of the Night & Compasses for the Qibla'
                    : '3. Les Étoiles : Horloges de la nuit et boussoles de la Qibla'}
                </h4>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">﴿ وَعَلَامَاتٍ ۚ وَبِالنَّجْمِ هُمْ يَهْتَدُونَ ﴾</div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« And landmarks. And by the stars they are [also] guided. »'
                      : '« ainsi que des points de repère. Et au moyen des étoiles [les gens] se guident. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة النحل ١٦:١٦)' : '(Sourate An-Nahl 16:16)'}
                  </span>
                </div>
              </div>

              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    {locale === 'ar'
                      ? 'تخدم النجوم في أمرين حيويين: التوجه المكاني نحو مكة المكرمة (القبلة بدون بوصلة عبر النجم القطبي)، وتقدير مضي ساعات الليل (قيام الليل، السحور، والفجر).'
                      : locale === 'en'
                      ? 'The stars serve two vital purposes: spatial direction toward Mecca (Qibla orientation via Polaris) and timekeeping through the night (Qiyām al-Layl, Sahur, Fajr).'
                      : 'Les étoiles servaient à deux fonctions vitales : l’orientation spatiale vers La Mecque (la Qibla via l’étoile polaire) et l’évaluation du temps nocturne (Qiyām al-Layl, Suhūr et Fajr).'}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Le Mīqāt et le Shatr */}
            <div className="cosmo-section">
              <div className="cosmo-header-row">
                <h4 className="cosmo-section-title">
                  {locale === 'ar'
                    ? '٤. الميقات والشطر : ركنا الصلاة اللذان لا ينفصلان'
                    : locale === 'en'
                    ? '4. “Mīqāt” (Time) and “Shatr” (Direction): The Inseparable Pillars'
                    : '4. Le « Mīqāt » (Le Temps) et le « Shatr » (La Direction) : Les deux piliers inséparables'}
                </h4>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">
                  ﴿ إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا ﴾
                </div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« Indeed, prayer has been decreed upon the believers a decree of specified times. »'
                      : '« ... car la Salât demeure, pour les croyants, une prescription, à des temps déterminés. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة النساء ٤:١٠٣)' : '(Sourate An-Nisā’ 4:103)'}
                  </span>
                </div>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">﴿ وَحَيْثُ مَا كُنتُمْ فَوَلُّوا وُجُوهَكُمْ شَطْرَهُ ﴾</div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« And wherever you [believers] are, turn your faces toward it [the Sacred Mosque]. »'
                      : '« Et où que vous soyez, tournez-y vos visages. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة البقرة ٢:١٤٤)' : '(Sourate Al-Baqarah 2:144)'}
                  </span>
                </div>
              </div>

              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    {locale === 'ar'
                      ? 'في الفقه الإسلامي، لا ينفك أحدهما عن الآخر: فالصلاة المؤداة نحو القبلة الصحيحة خارج وقتها باطلة، والصلاة المؤداة في وقتها مع تعمد الانحراف عن القبلة باطلة.'
                      : locale === 'en'
                      ? 'In Islamic jurisprudence, they never separate: a prayer offered toward the Qibla outside its time is invalid, and a prayer offered on time with intentional deviation from the Qibla is invalid.'
                      : 'Dans la jurisprudence islamique, l’un ne va jamais sans l’autre : une prière faite vers la Qibla mais hors de son temps est invalide, et une prière faite à l’heure mais volontairement détournée de la Qibla est invalide.'}
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Le Seigneur des deux Levants et des deux Couchants */}
            <div className="cosmo-section">
              <div className="cosmo-header-row">
                <h4 className="cosmo-section-title">
                  {locale === 'ar'
                    ? '٥. « رب المشرقين ورب المغربين » : دورة الفصول والسمت الزاوي'
                    : locale === 'en'
                    ? '5. “Lord of the Two Easts & Two Wests”: Seasonal Cycles & Azimuth'
                    : '5. « Le Seigneur des deux Levants et des deux Couchants » : Cycles et angles azimutaux'}
                </h4>
              </div>

              <div className="verse-box">
                <div className="verse-arabic">﴿ رَبُّ الْمَشْرِقَيْنِ وَرَبُّ الْمَغْرِبَيْنِ ﴾</div>
                {locale !== 'ar' && (
                  <div className="verse-translation">
                    {locale === 'en'
                      ? '« [He is] Lord of the two sunrises and Lord of the two sunsets. »'
                      : '« Seigneur des deux Levants et Seigneur des deux Couchants. »'}
                  </div>
                )}
                <div className="verse-footer-row">
                  <span className="verse-ref">
                    {locale === 'ar' ? '(سورة الرحمن ٥٥:١٧)' : '(Sourate Ar-Rahmān 55:17)'}
                  </span>
                </div>
              </div>

              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    {locale === 'ar'
                      ? 'الشمس لا تشرق ولا تغرب أبداً من نفس النقطة على مدار فصول السنة (بين الانقلاب الشتوي والصيفي). وقد استند علماء الميقات المسلمون إلى هذه الفروق في الزوايا لوضع الجداول الرياضية المثلثية الدقيقة التي تربط التوقيت المحلي بزاوية الكعبة المشرفة.'
                      : locale === 'en'
                      ? 'The Sun shifts its rising and setting points continuously between summer and winter solstices. Muslim astronomers used these Quranic angular variations to establish trigonometric tables linking local time directly to the Kaaba azimuth.'
                      : 'Le soleil change continuellement de point de lever et de coucher entre les solstices. Les savants musulmans du Mīqāt ont exploité ces variations angulaires pour concevoir les tables trigonométriques reliant l’heure locale à l’angle de la Ste Kaaba.'}
                  </div>
                </div>
              </div>
            </div>

            {/* Encadré résumé */}
            <div className="callout-box" style={{ background: 'rgba(207, 174, 104, 0.1)', borderColor: 'rgba(248, 232, 172, 0.4)' }}>
              <div className="callout-header">
                <span>{locale === 'ar' ? 'خلاصة وبيان' : locale === 'en' ? 'Summary' : 'En résumé'}</span>
              </div>
              <div className="bullet-list">
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>{locale === 'ar' ? 'الشمس وظلها : ' : locale === 'en' ? 'The Sun and its shadow: ' : 'Le Soleil et son ombre : '}</strong>
                    {locale === 'ar' ? 'يقيسان الزمان نهاراً ويرسمان محور القبلة.' : locale === 'en' ? 'measure daytime and define the Qibla bearing.' : 'mesurent le temps le jour et donnent l’axe de la Qibla.'}
                  </div>
                </div>
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>{locale === 'ar' ? 'النجوم : ' : locale === 'en' ? 'The Stars: ' : 'Les Étoiles : '}</strong>
                    {locale === 'ar' ? 'تضبط ساعات الليل وترشد المسافر في طريقه نحو مكة.' : locale === 'en' ? 'rhythm nighttime hours and chart the path to Mecca.' : 'rythment la nuit et guident sur la route de La Mecque.'}
                  </div>
                </div>
                <div className="bullet-item">
                  <span className="bullet-dot">•</span>
                  <div>
                    <strong>{locale === 'ar' ? 'المكان (القبلة) والزمان (الميقات) : ' : locale === 'en' ? 'Space (Qibla) and Time (Mīqāt): ' : 'L’espace (la Qibla) et le temps (le Mīqāt) : '}</strong>
                    {locale === 'ar' ? 'يتحدان خمس مرات كل يوم في كل صلاة يؤديها المسلم.' : locale === 'en' ? 'unite 5 times a day in every single prayer.' : 's’unissent 5 fois par jour dans chaque prière.'}
                  </div>
                </div>
              </div>
            </div>

            <button type="button" className="btn-collapse-bottom" onClick={() => handleClose(cosmoRef, setCosmoOpen)}>
              {collapseCosmo}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
