import type { Language } from "@/lib/i18n";

export const MUSIC_DUEL_CATEGORIES = ["Tempi", "Dinamika", "Artikulācija un raksturs", "Intervāli", "Ritms", "Harmonija", "Mūzikas forma", "Nošu raksts", "Instrumenti"] as const;
export type MusicDuelCategory = typeof MUSIC_DUEL_CATEGORIES[number];

export interface MusicDuelTerm {
  id: string;
  /** Original label for Italian terminology and fallback label for Latvian examples. */
  italian: string;
  category: MusicDuelCategory;
  prompts?: Record<Language, string>;
  translations: Record<Language, string>;
}

function pair(id: string, category: MusicDuelCategory, [lv, en, ru]: [string, string, string], [lvAnswer, enAnswer, ruAnswer]: [string, string, string]): MusicDuelTerm {
  return { id, italian: lv, category, prompts: { lv, en, ru }, translations: { lv: lvAnswer, en: enAnswer, ru: ruAnswer } };
}

const T: MusicDuelCategory = "Tempi";
const D: MusicDuelCategory = "Dinamika";
const A: MusicDuelCategory = "Artikulācija un raksturs";

export const MUSIC_DUEL_TERMS: MusicDuelTerm[] = [
  { id: "dt-01", italian: "Grave", category: T, translations: { lv: "Smagi, svinīgi lēni", en: "Solemnly slow", ru: "Тяжело, очень медленно" } },
  { id: "dt-02", italian: "Largo", category: T, translations: { lv: "Ļoti lēni un plaši", en: "Very slow and broad", ru: "Очень медленно и широко" } },
  { id: "dt-03", italian: "Lento", category: T, translations: { lv: "Lēni, vilkti", en: "Slowly", ru: "Медленно, протяжно" } },
  { id: "dt-04", italian: "Adagio", category: T, translations: { lv: "Lēni, mierīgi", en: "Slow and stately", ru: "Медленно, спокойно" } },
  { id: "dt-05", italian: "Andante", category: T, translations: { lv: "Nesteidzīgi, soļojot", en: "At a walking pace", ru: "Не спеша, шагом" } },
  { id: "dt-06", italian: "Andantino", category: T, translations: { lv: "Parasti kustīgāk par Andante; atkarīgs no konteksta", en: "Usually more flowing than Andante; context matters", ru: "Обычно подвижнее Andante; зависит от контекста" } },
  { id: "dt-07", italian: "Moderato", category: T, translations: { lv: "Mēreni", en: "Moderately", ru: "Умеренно" } },
  { id: "dt-08", italian: "Allegretto", category: T, translations: { lv: "Diezgan dzīvi", en: "Moderately fast", ru: "Довольно оживлённо" } },
  { id: "dt-09", italian: "Allegro", category: T, translations: { lv: "Ātri, dzīvespriecīgi", en: "Fast and bright", ru: "Быстро, весело" } },
  { id: "dt-10", italian: "Vivace", category: T, translations: { lv: "Dzīvi, mundri", en: "Lively and fast", ru: "Живо, бодро" } },
  { id: "dt-11", italian: "Presto", category: T, translations: { lv: "Ļoti ātri", en: "Very fast", ru: "Очень быстро" } },
  { id: "dt-12", italian: "Prestissimo", category: T, translations: { lv: "Visātrākajā tempā", en: "Extremely fast", ru: "Предельно быстро" } },
  { id: "dt-13", italian: "Accelerando", category: T, translations: { lv: "Paātrinot tempu", en: "Gradually speeding up", ru: "Ускоряя" } },
  { id: "dt-14", italian: "Ritardando", category: T, translations: { lv: "Palēninot tempu", en: "Gradually slowing down", ru: "Замедляя" } },
  { id: "dt-15", italian: "A tempo", category: T, translations: { lv: "Iepriekšējā tempā", en: "Back to original tempo", ru: "В прежнем темпе" } },

  { id: "dt-16", italian: "Pianissimo (pp)", category: D, translations: { lv: "Ļoti klusi", en: "Very soft", ru: "Очень тихо" } },
  { id: "dt-17", italian: "Piano (p)", category: D, translations: { lv: "Klusi", en: "Soft", ru: "Тихо" } },
  { id: "dt-18", italian: "Mezzo piano (mp)", category: D, translations: { lv: "Pusklusi", en: "Moderately soft", ru: "Не очень тихо" } },
  { id: "dt-19", italian: "Mezzo forte (mf)", category: D, translations: { lv: "Pusskaļi", en: "Moderately loud", ru: "Не очень громко" } },
  { id: "dt-20", italian: "Forte (f)", category: D, translations: { lv: "Skaļi, spēcīgi", en: "Loud, strong", ru: "Громко, сильно" } },
  { id: "dt-21", italian: "Fortissimo (ff)", category: D, translations: { lv: "Ļoti skaļi", en: "Very loud", ru: "Очень громко" } },
  { id: "dt-22", italian: "Crescendo", category: D, translations: { lv: "Pakāpeniski pastiprinot", en: "Gradually louder", ru: "Постепенно усиливая" } },
  { id: "dt-23", italian: "Diminuendo", category: D, translations: { lv: "Pakāpeniski klusinot", en: "Gradually softer", ru: "Постепенно затихая" } },
  { id: "dt-24", italian: "Sforzando (sf)", category: D, translations: { lv: "Pēkšņs spēcīgs akcents uz nots vai akorda", en: "Sudden strong accent on a note or chord", ru: "Внезапный сильный акцент отдельной ноты или аккорда" } },
  { id: "dt-25", italian: "Subito piano", category: D, translations: { lv: "Pēkšņi klusi", en: "Suddenly soft", ru: "Внезапно тихо" } },

  { id: "dt-26", italian: "Legato", category: A, translations: { lv: "Saistīti, plūstoši", en: "Smooth and connected", ru: "Связанно, плавно" } },
  { id: "dt-27", italian: "Staccato", category: A, translations: { lv: "Īsi, saraustīti", en: "Short and detached", ru: "Коротко, отрывисто" } },
  { id: "dt-28", italian: "Tenuto", category: A, translations: { lv: "Vienu noti patur pilnā vērtībā", en: "Hold a note for its full value", ru: "Выдержать полную длительность отдельной ноты" } },
  { id: "dt-29", italian: "Marcato", category: A, translations: { lv: "Izcelti, uzsvērti", en: "Marked, accented", ru: "Подчёркнуто, выделяя" } },
  { id: "dt-30", italian: "Cantabile", category: A, translations: { lv: "Dziedoši", en: "In a singing style", ru: "Певуче" } },
  { id: "dt-31", italian: "Dolce", category: A, translations: { lv: "Maigi, saldi", en: "Sweetly, gently", ru: "Нежно, ласково" } },
  { id: "dt-32", italian: "Espressivo", category: A, translations: { lv: "Izteiksmīgi", en: "Expressively", ru: "Выразительно" } },
  { id: "dt-33", italian: "Con moto", category: A, translations: { lv: "Ar kustību", en: "With movement", ru: "С движением" } },
  { id: "dt-34", italian: "Con brio", category: A, translations: { lv: "Ar uguni, spoži", en: "With spirit and vigor", ru: "С огнём, с жаром" } },
  { id: "dt-35", italian: "Maestoso", category: A, translations: { lv: "Cēli, majestātiski", en: "Majestically", ru: "Величественно, торжественно" } },
  { id: "dt-36", italian: "Grazioso", category: A, translations: { lv: "Graciozi, daiļi", en: "Gracefully", ru: "Грациозно, изящно" } },
  { id: "dt-37", italian: "Scherzando", category: A, translations: { lv: "Rotaļīgi, jokojot", en: "Playfully", ru: "Шутливо, игриво" } },
  { id: "dt-38", italian: "Tranquillo", category: A, translations: { lv: "Mierīgi, rāmi", en: "Calmly, quietly", ru: "Спокойно, безмятежно" } },
  { id: "dt-39", italian: "Agitato", category: A, translations: { lv: "Satraukti, nemierīgi", en: "Agitated, restless", ru: "Взволнованно, тревожно" } },
  { id: "dt-40", italian: "Da capo al fine", category: A, translations: { lv: "No sākuma līdz vārdam Fine", en: "From the beginning to the Fine marking", ru: "С начала до слова Fine" } },

  { id: "dt-41", italian: "Larghetto", category: "Tempi", translations: { lv: "Nedaudz kustīgāk nekā Largo", en: "A little more flowing than Largo", ru: "Чуть подвижнее Largo" } },
  { id: "dt-42", italian: "Tempo primo", category: "Tempi", translations: { lv: "Skaņdarba sākuma tempā", en: "In the opening tempo", ru: "В первоначальном темпе произведения" } },
  { id: "dt-43", italian: "Più mosso", category: "Tempi", translations: { lv: "Kustīgāk par līdzšinējo tempu", en: "More animated than the preceding tempo", ru: "Подвижнее предыдущего темпа" } },
  { id: "dt-44", italian: "Meno mosso", category: "Tempi", translations: { lv: "Mazāk kustīgi par līdzšinējo tempu", en: "Less animated than the preceding tempo", ru: "Менее подвижно, чем в предыдущем темпе" } },
  { id: "dt-45", italian: "Fortepiano (fp)", category: "Dinamika", translations: { lv: "Skaļš sākums, tūlīt pēc tā klusi", en: "Loud attack followed immediately by soft", ru: "Громкое начало с немедленным переходом к тихому звуку" } },
  { id: "dt-46", italian: "Subito forte", category: "Dinamika", translations: { lv: "Pēkšņi skaļi", en: "Suddenly loud", ru: "Внезапно громко" } },
  { id: "dt-47", italian: "Pizzicato", category: "Artikulācija un raksturs", translations: { lv: "Plūcot stīgas", en: "By plucking the strings", ru: "Щипком струн" } },
  { id: "dt-48", italian: "Arco", category: "Artikulācija un raksturs", translations: { lv: "Spēlējot ar lociņu", en: "Play with the bow", ru: "Играть смычком" } },
  { id: "dt-49", italian: "Glissando", category: "Artikulācija un raksturs", translations: { lv: "Slīdot starp skaņas augstumiem", en: "Sliding between pitches", ru: "Скользя между высотами звука" } },
  { id: "dt-50", italian: "Sostenuto", category: "Artikulācija un raksturs", translations: { lv: "Izturot un balstot frāzi", en: "Sustained phrasing", ru: "Выдерживая и поддерживая фразу" } },

  pair("di-01", "Intervāli", ["Tīra prīma (t1)","Perfect unison (P1)","Чистая прима (ч1)"], ["0 pustoņu","0 semitones","0 полутонов"]),
  pair("di-02", "Intervāli", ["Maza sekunda (m2)","Minor second (m2)","Малая секунда (м2)"], ["1 pustonis","1 semitone","1 полутон"]),
  pair("di-03", "Intervāli", ["Liela sekunda (l2)","Major second (M2)","Большая секунда (б2)"], ["2 pustoņi","2 semitones","2 полутона"]),
  pair("di-04", "Intervāli", ["Maza terca (m3)","Minor third (m3)","Малая терция (м3)"], ["3 pustoņi","3 semitones","3 полутона"]),
  pair("di-05", "Intervāli", ["Liela terca (l3)","Major third (M3)","Большая терция (б3)"], ["4 pustoņi","4 semitones","4 полутона"]),
  pair("di-06", "Intervāli", ["Tīra kvarta (t4)","Perfect fourth (P4)","Чистая кварта (ч4)"], ["5 pustoņi","5 semitones","5 полутонов"]),
  pair("di-07", "Intervāli", ["Tritons","Tritone","Тритон"], ["6 pustoņi","6 semitones","6 полутонов"]),
  pair("di-08", "Intervāli", ["Tīra kvinta (t5)","Perfect fifth (P5)","Чистая квинта (ч5)"], ["7 pustoņi","7 semitones","7 полутонов"]),
  pair("di-09", "Intervāli", ["Maza seksta (m6)","Minor sixth (m6)","Малая секста (м6)"], ["8 pustoņi","8 semitones","8 полутонов"]),
  pair("di-10", "Intervāli", ["Liela seksta (l6)","Major sixth (M6)","Большая секста (б6)"], ["9 pustoņi","9 semitones","9 полутонов"]),
  pair("di-11", "Intervāli", ["Maza septīma (m7)","Minor seventh (m7)","Малая септима (м7)"], ["10 pustoņu","10 semitones","10 полутонов"]),
  pair("di-12", "Intervāli", ["Liela septīma (l7)","Major seventh (M7)","Большая септима (б7)"], ["11 pustoņu","11 semitones","11 полутонов"]),
  pair("di-13", "Intervāli", ["Tīra oktāva (t8)","Perfect octave (P8)","Чистая октава (ч8)"], ["12 pustoņu","12 semitones","12 полутонов"]),
  pair("dr-01", "Ritms", ["Parasts 2/4","Typical 2/4","Обычный размер 2/4"], ["Divi ceturtdaļsitieni","Two quarter-note beats","Две доли по четверти"]),
  pair("dr-02", "Ritms", ["Parasts 3/4","Typical 3/4","Обычный размер 3/4"], ["Trīs ceturtdaļsitieni","Three quarter-note beats","Три доли по четверти"]),
  pair("dr-03", "Ritms", ["Parasts 4/4","Typical 4/4","Обычный размер 4/4"], ["Četri ceturtdaļsitieni","Four quarter-note beats","Четыре доли по четверти"]),
  pair("dr-04", "Ritms", ["Parasts 6/8","Typical 6/8","Обычный размер 6/8"], ["Divas grupas pa trim astotdaļām","Two groups of three eighth notes","Две группы по три восьмые"]),
  pair("dr-05", "Ritms", ["Parasts 9/8","Typical 9/8","Обычный размер 9/8"], ["Trīs grupas pa trim astotdaļām","Three groups of three eighth notes","Три группы по три восьмые"]),
  pair("dr-06", "Ritms", ["Parasts 12/8","Typical 12/8","Обычный размер 12/8"], ["Četras grupas pa trim astotdaļām","Four groups of three eighth notes","Четыре группы по три восьмые"]),
  pair("dr-07", "Ritms", ["Punkts aiz nots","Dot after a note","Точка после ноты"], ["Pievieno pusi no nots ilguma","Adds half the note value","Добавляет половину длительности ноты"]),
  pair("dr-08", "Ritms", ["Uztakts","Pickup (anacrusis)","Затакт"], ["Nepilna takts frāzes sākumā","Incomplete bar at the start of a phrase","Неполный такт в начале фразы"]),
  pair("dr-09", "Ritms", ["Triole","Triplet","Триоль"], ["Trīs vienības parasto divu vietā","Three units in the usual time of two","Три длительности вместо обычных двух"]),
  pair("dr-10", "Ritms", ["Ritma saite","Tie","Соединительная лига"], ["Apvieno vienāda augstuma nošu ilgumus","Combines durations of the same pitch","Объединяет длительности нот одной высоты"]),
  pair("dh-01", "Harmonija", ["Tonika (T)","Tonic (T)","Тоника (T)"], ["I pakāpes galvenā funkcija","Main harmonic function built on I","Главная гармоническая функция I ступени"]),
  pair("dh-02", "Harmonija", ["Subdominante (S)","Subdominant (S)","Субдоминанта (S)"], ["IV pakāpes galvenā funkcija","Main harmonic function built on IV","Главная гармоническая функция IV ступени"]),
  pair("dh-03", "Harmonija", ["Dominante (D)","Dominant (D)","Доминанта (D)"], ["V pakāpes galvenā funkcija","Main harmonic function built on V","Главная гармоническая функция V ступени"]),
  pair("dh-04", "Harmonija", ["Mažora trijskanis","Major triad","Мажорное трезвучие"], ["Liela terca, tad maza terca","Major third, then minor third","Большая терция, затем малая"]),
  pair("dh-05", "Harmonija", ["Minora trijskanis","Minor triad","Минорное трезвучие"], ["Maza terca, tad liela terca","Minor third, then major third","Малая терция, затем большая"]),
  pair("dh-06", "Harmonija", ["Pamazināts trijskanis","Diminished triad","Уменьшённое трезвучие"], ["Divas mazas tercas","Two minor thirds","Две малые терции"]),
  pair("dh-07", "Harmonija", ["Palielināts trijskanis","Augmented triad","Увеличенное трезвучие"], ["Divas lielas tercas","Two major thirds","Две большие терции"]),
  pair("dh-08", "Harmonija", ["Trijskaņa pirmais apvērsums","First-inversion triad","Первое обращение трезвучия"], ["Akorda terca basā","Chord third in the bass","Терция аккорда в басу"]),
  pair("dh-09", "Harmonija", ["Trijskaņa otrais apvērsums","Second-inversion triad","Второе обращение трезвучия"], ["Akorda kvinta basā","Chord fifth in the bass","Квинта аккорда в басу"]),
  pair("dh-10", "Harmonija", ["Dominantes septakorda trešais apvērsums","Third-inversion dominant seventh chord","Третье обращение доминантсептаккорда"], ["Akorda septīma basā","Chord seventh in the bass","Септима аккорда в басу"]),
  pair("df-01", "Mūzikas forma", ["Divdaļu forma","Binary form","Двухчастная форма"], ["Divas nodaļas A–B","Two sections A–B","Два раздела A–B"]),
  pair("df-02", "Mūzikas forma", ["Vienkārša trijdaļu forma","Simple ternary form","Простая трёхчастная форма"], ["A–B–A: sākums atgriežas pēc kontrasta","A–B–A: opening returns after contrast","A–B–A: начало возвращается после контраста"]),
  pair("df-03", "Mūzikas forma", ["Rondo","Rondo","Рондо"], ["A–B–A–C–A: refrēns starp epizodēm","A–B–A–C–A: refrain alternates with episodes","A–B–A–C–A: рефрен чередуется с эпизодами"]),
  pair("df-04", "Mūzikas forma", ["Variāciju forma","Theme and variations","Тема с вариациями"], ["Tēma un vairāki tās pārveidojumi","Theme and successive transformations","Тема и ряд её преобразований"]),
  pair("df-05", "Mūzikas forma", ["Koda","Coda","Кода"], ["Papildu noslēguma posms pēc pamatdaļām","Closing section after the main sections","Заключительный раздел после основных частей"]),
  pair("df-06", "Mūzikas forma", ["Ekspozīcija sonātes formā","Sonata exposition","Экспозиция сонатной формы"], ["Sākotnējais tematiskā materiāla izklāsts","Initial presentation of thematic material","Первоначальное изложение тематического материала"]),
  pair("df-07", "Mūzikas forma", ["Izstrādājums sonātes formā","Sonata development","Разработка сонатной формы"], ["Pārveido un attīsta iepriekš izklāstīto materiālu","Transforms and develops previously presented material","Преобразует и развивает ранее изложенный материал"]),
  pair("df-08", "Mūzikas forma", ["Reprīze sonātes formā","Sonata recapitulation","Реприза сонатной формы"], ["Pēc izstrādājuma atgriež ekspozīcijas tēmas","Returns to exposition themes after the development","Возвращает темы экспозиции после разработки"]),
  pair("df-09", "Mūzikas forma", ["Ostinato","Ostinato","Остинато"], ["Atkārtots ritma vai melodijas zīmējums","Repeated rhythmic or melodic pattern","Повторяющийся ритмический или мелодический рисунок"]),
  pair("dn-01", "Nošu raksts", ["Sol atslēga","Treble clef","Скрипичный ключ"], ["Pirmās oktāvas Sol uz 2. līnijas","G4 on the second line from below","Соль первой октавы на второй линейке снизу"]),
  pair("dn-02", "Nošu raksts", ["Fa atslēga","Bass clef","Басовый ключ"], ["Mazās oktāvas Fa uz 4. līnijas","F3 on the fourth line from below","Фа малой октавы на четвёртой линейке снизу"]),
  pair("dn-03", "Nošu raksts", ["Alta atslēga","Alto clef","Альтовый ключ"], ["Pirmās oktāvas Do uz 3. līnijas","Middle C on the third line from below","До первой октавы на третьей линейке снизу"]),
  pair("dn-04", "Nošu raksts", ["Tenora atslēga","Tenor clef","Теноровый ключ"], ["Pirmās oktāvas Do uz 4. līnijas","Middle C on the fourth line from below","До первой октавы на четвёртой линейке снизу"]),
  pair("dn-05", "Nošu raksts", ["Diēzs ♯","Sharp ♯","Диез ♯"], ["Paaugstina skaņu par pustoni","Raises the pitch by one semitone","Повышает звук на полутон"]),
  pair("dn-06", "Nošu raksts", ["Bemols ♭","Flat ♭","Бемоль ♭"], ["Pazemina skaņu par pustoni","Lowers the pitch by one semitone","Понижает звук на полутон"]),
  pair("dn-07", "Nošu raksts", ["Bekars ♮","Natural ♮","Бекар ♮"], ["Atceļ diēza vai bemola darbību","Cancels a sharp or flat","Отменяет действие диеза или бемоля"]),
  pair("dn-08", "Nošu raksts", ["Palīglīnija","Ledger line","Добавочная линейка"], ["Īsa līnija ārpus nošlīniju sistēmas","Short line extending the staff","Короткая линейка за пределами нотного стана"]),
  pair("dn-09", "Nošu raksts", ["8va virs notīm","8va above the notes","8va над нотами"], ["Spēlē oktāvu augstāk par pierakstu","Play an octave above written pitch","Играть на октаву выше записи"]),
  pair("dins-01", "Instrumenti", ["Oboja un fagots","Oboe and bassoon","Гобой и фагот"], ["Koka pūšaminstrumenti ar dubulto mēlīti","Double-reed woodwinds","Деревянные духовые с двойной тростью"]),
  pair("dins-02", "Instrumenti", ["Klarnete un saksofons","Clarinet and saxophone","Кларнет и саксофон"], ["Koka pūšaminstrumenti ar vienu mēlīti","Single-reed woodwinds","Деревянные духовые с одинарной тростью"]),
  pair("dins-03", "Instrumenti", ["Šķērsflauta","Transverse flute","Поперечная флейта"], ["Gaiss virzīts pāri iepūšanas atveres malai","Air is directed across an embouchure hole","Воздух направляется на край отверстия для вдувания"]),
  pair("dins-04", "Instrumenti", ["Trombons ar kulisi","Slide trombone","Тромбон с кулисой"], ["Caurules garumu galvenokārt maina ar kulisi","Tube length is primarily adjusted with a slide","Длина трубки меняется прежде всего кулисой"]),
  pair("dins-05", "Instrumenti", ["Tuba","Tuba","Туба"], ["Zemākais standarta metālpūtēju kvinteta instruments","Lowest instrument in a standard brass quintet","Самый низкий инструмент стандартного медного квинтета"]),
  pair("dins-06", "Instrumenti", ["Alts","Viola","Альт"], ["Orķestra stīgu instruments, kas bieži lasa alta atslēgā","Orchestral string instrument that often reads alto clef","Оркестровый струнный инструмент, часто читающий альтовый ключ"]),
  pair("dins-07", "Instrumenti", ["Timpāni","Timpani","Литавры"], ["Regulējama augstuma bungas ar katlveida korpusu","Tunably pitched drums with bowl-shaped bodies","Барабаны с чашеобразным корпусом и настраиваемой высотой"]),
  pair("dins-08", "Instrumenti", ["Ksilofons","Xylophone","Ксилофон"], ["Sitamais instruments ar noskaņotām koka plāksnēm","Percussion instrument with tuned wooden bars","Ударный инструмент с настроенными деревянными пластинками"]),
];

export const MUSIC_DUEL_PAIR_COUNTS = [3, 5, 7] as const;
export type MusicDuelPairCount = typeof MUSIC_DUEL_PAIR_COUNTS[number];
export type MusicDuelTopic = MusicDuelCategory | "Visi";
export type MusicDuelRound = { left: MusicDuelTerm[]; right: MusicDuelTerm[] };

function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

export function createMusicDuelRound(
  topic: MusicDuelTopic,
  size: MusicDuelPairCount,
  previousIds: readonly string[] = [],
  random = Math.random,
): MusicDuelRound {
  const seen = new Set(previousIds);
  const pool = MUSIC_DUEL_TERMS.filter((term) => topic === "Visi" || term.category === topic);
  const fresh = shuffled(pool.filter((term) => !seen.has(term.id)), random);
  const recentlySeen = shuffled(pool.filter((term) => seen.has(term.id)), random);
  const entries = [...fresh, ...recentlySeen].slice(0, size);
  const left = shuffled(entries, random);
  let right = shuffled(entries, random);
  if (right.length > 1 && right.every((item, index) => item.id === left[index].id)) {
    right = [...right.slice(1), right[0]];
  }
  return { left, right };
}
