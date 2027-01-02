import type { Language } from "@/lib/i18n";

export const MUSIC_DUEL_CATEGORIES = ["Tempi", "Dinamika", "Artikulācija un raksturs", "Atskaņojuma secība"] as const;
export type MusicDuelCategory = typeof MUSIC_DUEL_CATEGORIES[number];

export interface MusicDuelTerm {
  id: string;
  italian: string;
  category: MusicDuelCategory;
  translations: Record<Language, string>;
}

const T: MusicDuelCategory = "Tempi";
const D: MusicDuelCategory = "Dinamika";
const A: MusicDuelCategory = "Artikulācija un raksturs";
const R: MusicDuelCategory = "Atskaņojuma secība";

function term(id: number, italian: string, category: MusicDuelCategory, lv: string, en: string, ru: string): MusicDuelTerm {
  return { id: `dt-${id}`, italian, category, translations: { lv, en, ru } };
}

export const MUSIC_DUEL_TERMS: MusicDuelTerm[] = [
  { id: "dt-01", italian: "Grave", category: T, translations: { lv: "Smagi, svinīgi lēni", en: "Slow, weighty and solemn", ru: "Медленно, тяжело и торжественно" } },
  { id: "dt-02", italian: "Largo", category: T, translations: { lv: "Ļoti lēni un plaši", en: "Very slow and broad", ru: "Очень медленно и широко" } },
  { id: "dt-03", italian: "Lento", category: T, translations: { lv: "Lēni, vilkti", en: "Slowly, with sustained motion", ru: "Медленно, протяжно" } },
  { id: "dt-04", italian: "Adagio", category: T, translations: { lv: "Lēni, mierīgi", en: "Slow and stately", ru: "Медленно, спокойно" } },
  { id: "dt-05", italian: "Andante", category: T, translations: { lv: "Nesteidzīgi, soļojot", en: "At a walking pace", ru: "Не спеша, шагом" } },
  { id: "dt-06", italian: "Andantino", category: T, translations: { lv: "Nedaudz atšķirīgs no Andante, bieži kustīgāk", en: "A variation on Andante, often more flowing", ru: "Вариант Andante, часто подвижнее" } },
  { id: "dt-07", italian: "Moderato", category: T, translations: { lv: "Mēreni", en: "Moderately", ru: "Умеренно" } },
  { id: "dt-08", italian: "Allegretto", category: T, translations: { lv: "Diezgan dzīvi", en: "Moderately fast", ru: "Довольно оживлённо" } },
  { id: "dt-09", italian: "Allegro", category: T, translations: { lv: "Ātri, dzīvespriecīgi", en: "Fast and bright", ru: "Быстро, весело" } },
  { id: "dt-10", italian: "Vivace", category: T, translations: { lv: "Dzīvi, mundri", en: "Lively and fast", ru: "Живо, бодро" } },
  { id: "dt-11", italian: "Presto", category: T, translations: { lv: "Ļoti ātri", en: "Very fast", ru: "Очень быстро" } },
  { id: "dt-12", italian: "Prestissimo", category: T, translations: { lv: "Visātrākajā tempā", en: "Extremely fast", ru: "Предельно быстро" } },
  { id: "dt-13", italian: "Accelerando", category: T, translations: { lv: "Pakāpeniski paātrinot tempu", en: "Gradually speeding up", ru: "Постепенно ускоряя темп" } },
  { id: "dt-14", italian: "Ritardando", category: T, translations: { lv: "Pakāpeniski palēninot tempu", en: "Gradually slowing down", ru: "Постепенно замедляя темп" } },
  { id: "dt-15", italian: "A tempo", category: T, translations: { lv: "Atgriežoties tempā pirms pēdējās tempa maiņas", en: "Return to the tempo before the latest change", ru: "Вернуться к темпу до последнего изменения" } },

  { id: "dt-16", italian: "Pianissimo (pp)", category: D, translations: { lv: "Ļoti klusi", en: "Very soft", ru: "Очень тихо" } },
  { id: "dt-17", italian: "Piano (p)", category: D, translations: { lv: "Klusi", en: "Soft", ru: "Тихо" } },
  { id: "dt-18", italian: "Mezzo piano (mp)", category: D, translations: { lv: "Pusklusi", en: "Moderately soft", ru: "Умеренно тихо" } },
  { id: "dt-19", italian: "Mezzo forte (mf)", category: D, translations: { lv: "Pusskaļi", en: "Moderately loud", ru: "Умеренно громко" } },
  { id: "dt-20", italian: "Forte (f)", category: D, translations: { lv: "Skaļi, spēcīgi", en: "Loud, strong", ru: "Громко, сильно" } },
  { id: "dt-21", italian: "Fortissimo (ff)", category: D, translations: { lv: "Ļoti skaļi", en: "Very loud", ru: "Очень громко" } },
  { id: "dt-22", italian: "Crescendo", category: D, translations: { lv: "Pakāpeniski pastiprinot", en: "Gradually louder", ru: "Постепенно усиливая" } },
  { id: "dt-23", italian: "Diminuendo", category: D, translations: { lv: "Pakāpeniski klusinot", en: "Gradually softer", ru: "Постепенно затихая" } },
  { id: "dt-24", italian: "Sforzando (sf)", category: D, translations: { lv: "Pēkšņi akcentējot", en: "Sudden strong accent", ru: "Внезапный акцент" } },
  { id: "dt-25", italian: "Subito piano", category: D, translations: { lv: "Pēkšņi klusi", en: "Suddenly soft", ru: "Внезапно тихо" } },

  { id: "dt-26", italian: "Legato", category: A, translations: { lv: "Saistīti, plūstoši", en: "Smooth and connected", ru: "Связанно, плавно" } },
  { id: "dt-27", italian: "Staccato", category: A, translations: { lv: "Īsi, nošķirot skaņas", en: "Short and detached", ru: "Коротко, отрывисто" } },
  { id: "dt-28", italian: "Tenuto", category: A, translations: { lv: "Izturēti, pilnā garumā", en: "Held for full value", ru: "Выдерживая полную длительность" } },
  { id: "dt-29", italian: "Marcato", category: A, translations: { lv: "Izcelti, uzsvērti", en: "Marked, accented", ru: "Подчёркнуто, с акцентом" } },
  { id: "dt-30", italian: "Cantabile", category: A, translations: { lv: "Dziedoši", en: "In a singing style", ru: "Певуче" } },
  { id: "dt-31", italian: "Dolce", category: A, translations: { lv: "Maigi, saldi", en: "Sweetly, gently", ru: "Нежно, ласково" } },
  { id: "dt-32", italian: "Espressivo", category: A, translations: { lv: "Izteiksmīgi", en: "Expressively", ru: "Выразительно" } },
  { id: "dt-33", italian: "Con moto", category: A, translations: { lv: "Ar kustību", en: "With movement", ru: "С движением" } },
  { id: "dt-34", italian: "Con brio", category: A, translations: { lv: "Dzirkstoši un enerģiski", en: "With bright energy", ru: "Оживлённо, с блеском" } },
  { id: "dt-35", italian: "Maestoso", category: A, translations: { lv: "Cēli, majestātiski", en: "Majestically", ru: "Величественно, торжественно" } },
  { id: "dt-36", italian: "Grazioso", category: A, translations: { lv: "Graciozi, daiļi", en: "Gracefully", ru: "Грациозно, изящно" } },
  { id: "dt-37", italian: "Scherzando", category: A, translations: { lv: "Rotaļīgi, jokojot", en: "Playfully", ru: "Шутливо, игриво" } },
  { id: "dt-38", italian: "Tranquillo", category: A, translations: { lv: "Mierīgi, rāmi", en: "Calmly, quietly", ru: "Спокойно, безмятежно" } },
  { id: "dt-39", italian: "Agitato", category: A, translations: { lv: "Satraukti, nemierīgi", en: "Agitated, restless", ru: "Взволнованно, тревожно" } },
  { id: "dt-40", italian: "Da capo al fine", category: R, translations: { lv: "Atkārto no paša sākuma līdz norādei Fine", en: "Repeat from the start up to Fine", ru: "Повторить с начала до Fine" } },

  // Authored study glosses; syllabus scope checked against ABRSM and Trinity performance directions.
  term(41, "Larghetto", T, "Nedaudz kustīgāk nekā Largo", "A little quicker than Largo", "Чуть подвижнее Largo"),
  term(42, "Tempo primo", T, "Atgriezties skaņdarba pašā sākuma tempā", "Return to the opening tempo", "Вернуться к начальному темпу"),
  term(43, "Più mosso", T, "Kustīgāk un ātrāk nekā līdz šim", "Move more quickly than before", "Двигаться подвижнее и быстрее"),
  term(44, "Meno mosso", T, "Mazāk kustīgi un lēnāk nekā līdz šim", "Move more slowly than before", "Двигаться менее подвижно, медленнее"),
  term(45, "Rallentando", T, "Pakāpeniski palēninot tempu", "Ease gradually into a slower tempo", "Постепенно замедлять темп"),
  term(46, "Ritenuto", T, "Pieturot tempu uzreiz, ne pakāpeniski", "Hold the pace back at once", "Сразу сдержать темп"),
  term(47, "Stringendo", T, "Ar pieaugošu steigu virzoties ātrāk", "Press forward with growing urgency", "Устремляться вперёд, ускоряя движение"),
  term(48, "Allargando", T, "Palēninot un paplašinot mūzikas plūdumu", "Slow down with a broader flow", "Замедляя и расширяя музыкальное движение"),
  term(49, "Tempo rubato", T, "Elastīgi mainot laiku frāzes izteiksmei", "Flex the timing to shape the phrase", "Гибко менять время ради выразительности фразы"),
  term(50, "Tempo comodo", T, "Ērtā, dabiskā tempā", "At a comfortable, natural pace", "В удобном, естественном темпе"),
  term(51, "L’istesso tempo", T, "Saglabāt līdzšinējo tempu arī pēc taktsmēra maiņas", "Keep the pace even when the metre changes", "Сохранить прежний темп при смене размера"),
  term(52, "Tempo giusto", T, "Precīzā, stingri turētā tempā", "Keep a strict, steady tempo", "В точном, строго выдержанном темпе"),
  term(53, "Adagietto", T, "Mazliet kustīgāk nekā Adagio", "A little quicker than Adagio", "Чуть подвижнее Adagio"),
  term(54, "A piacere", T, "Pēc izpildītāja ieskatiem, brīvi", "Freely, at the performer’s discretion", "Свободно, по усмотрению исполнителя"),
  term(55, "Doppio movimento", T, "Divreiz ātrāk nekā iepriekšējā tempā", "At twice the previous speed", "Вдвое быстрее прежнего темпа"),
  term(56, "Alla marcia", T, "Marša gaitā vai raksturā", "In the style or pace of a march", "В характере или темпе марша"),
  term(57, "Vivacissimo", T, "Ļoti dzīvi un kustīgi", "With exceptional liveliness", "Исключительно живо, подвижно"),

  term(58, "Fortepiano (fp)", D, "Skaļš sākums, pēc kura tūlīt jāspēlē klusi", "Attack loudly and immediately become soft", "Громкая атака, сразу после неё тихо"),
  term(59, "Subito forte", D, "Pēkšņi pāriet uz skaļu skanējumu", "Switch suddenly to a loud dynamic", "Внезапно перейти к громкой звучности"),
  term(60, "Pianississimo (ppp)", D, "Vēl klusāk nekā pp", "Softer still than pp", "Ещё тише, чем pp"),
  term(61, "Fortississimo (fff)", D, "Vēl skaļāk nekā ff", "Louder still than ff", "Ещё громче, чем ff"),
  term(62, "Sotto voce", D, "Klusā, pieklusinātā balsī", "In a hushed, subdued voice", "Приглушённым, тихим голосом"),
  term(63, "A niente", D, "Samazināt skaļumu, līdz skaņa pavisam izzūd", "Fade until no sound remains", "Убавить звук до полного исчезновения"),
  term(64, "Smorzando", D, "Pakāpeniski klusinot skaņu līdz izdzišanai", "Gradually soften and let the sound fade", "Постепенно приглушая звучание до угасания"),
  term(65, "Morendo", D, "Skanējumam pamazām izdziestot", "Let the sound gradually die away", "Постепенно дать звучанию угаснуть"),
  term(66, "Perdendosi", D, "Izzūdot, parasti arvien klusāk un lēnāk", "Fade away, usually softer and slower", "Исчезая, обычно всё тише и медленнее"),
  term(67, "Rinforzando (rfz)", D, "Ar papildu spēku izceļot skaņu vai īsu frāzi", "Reinforce a note or short phrase", "Усиленно выделить звук или короткую фразу"),
  term(68, "Calando", D, "Kļūstot gan klusāk, gan lēnāk", "Ease off in both volume and speed", "Становясь одновременно тише и медленнее"),
  term(69, "Più forte", D, "Skaļāk par līdzšinējo skanējumu", "Louder than the current dynamic", "Громче прежней звучности"),
  term(70, "Più piano", D, "Vēl klusāk par līdzšinējo skanējumu", "Softer than the current dynamic", "Тише прежней звучности"),
  term(71, "Meno forte", D, "Mazāk skaļi nekā līdz šim", "Less loudly than before", "Менее громко, чем прежде"),
  term(72, "Meno piano", D, "Mazāk klusi nekā līdz šim", "Less softly than before", "Менее тихо, чем прежде"),
  term(73, "Sonoro", D, "Ar pilnu, skanīgu toni", "With a full, resonant tone", "Полным, звучным тоном"),

  term(74, "Pizzicato", A, "Stīgas plūcot, nevis velkot lociņu", "Pluck the strings instead of bowing", "Щипать струны вместо игры смычком"),
  term(75, "Arco", A, "Stīgu instrumentu atkal spēlēt ar lociņu", "Resume bowing the string instrument", "Вернуться к игре смычком"),
  term(76, "Glissando", A, "Slīdoši pāriet no viena skaņas augstuma uz citu", "Slide between pitches", "Плавно переходить от одной высоты звука к другой"),
  term(77, "Sostenuto", A, "Noturēti, balstot skaņas un frāzi", "Sustain the tone and phrase", "Выдерживая и поддерживая звук и фразу"),
  term(78, "Staccatissimo", A, "Ļoti īsi un vēl vairāk nošķirti nekā staccato", "More sharply detached than staccato", "Ещё короче и отрывистее, чем staccato"),
  term(79, "Portato", A, "Viegli nošķirot skaņas plūstošā frāzē", "Gently separate notes within a flowing phrase", "Мягко разделять звуки внутри плавной фразы"),
  term(80, "Sul tasto", A, "Vilkt lociņu pāri grifam", "Bow over the fingerboard", "Вести смычок над грифом"),
  term(81, "Sul ponticello", A, "Vilkt lociņu tuvu stīgu balstiņam", "Bow close to the bridge", "Вести смычок близко к подставке"),
  term(82, "Con sordino", A, "Spēlēt ar surdīni", "Play with a mute", "Играть с сурдиной"),
  term(83, "Senza sordino", A, "Spēlēt bez surdīnes", "Play without a mute", "Играть без сурдины"),
  term(84, "Una corda", A, "Klavierēm lietot kreiso, klusināšanas pedāli", "Use the piano’s soft pedal", "Нажать левую педаль фортепиано"),
  term(85, "Tre corde", A, "Klavierēm atlaist kreiso, klusināšanas pedāli", "Release the piano’s soft pedal", "Отпустить левую педаль фортепиано"),
  term(86, "Col legno", A, "Lietot lociņa koka daļu, nevis astrus", "Use the wood of the bow rather than the hair", "Играть деревянной частью смычка, а не волосом"),
  term(87, "Leggiero", A, "Viegli, bez smagnējuma", "With a light touch", "Легко, без тяжести"),
  term(88, "Pesante", A, "Smagi, ar svaru un uzsvaru", "With weight and emphasis", "Тяжело, весомо, с нажимом"),
  term(89, "Appassionato", A, "Kaislīgi, ar spēcīgām izjūtām", "With strong passion", "Страстно, с сильным чувством"),
  term(90, "Tutti", A, "Spēlē vai dzied visi attiecīgie izpildītāji", "All performers in the group play or sing", "Играют или поют все участники группы"),

  term(91, "Da capo (D.C.)", R, "Atgriežas skaņdarba pašā sākumā", "Go back to the very beginning", "Вернуться к самому началу"),
  term(92, "Dal segno (D.S.)", R, "Atgriežas pie norādītās segno zīmes", "Return to the segno symbol", "Вернуться к знаку segno"),
  term(93, "Dal segno al fine", R, "Atkārto no segno zīmes līdz norādei Fine", "Repeat from the segno up to Fine", "Повторить от знака segno до Fine"),
  term(94, "Da capo al coda", R, "Atgriežas sākumā, vēlāk pie norādes pāriet uz kodu", "Go back to the start, then jump to the coda where marked", "Вернуться к началу, затем по указанию перейти к коде"),
  term(95, "Dal segno al coda", R, "Atgriežas pie segno zīmes, vēlāk pie norādes pāriet uz kodu", "Go to the segno, then jump to the coda where marked", "Вернуться к знаку segno, затем по указанию перейти к коде"),
  term(96, "Al coda", R, "Norādītajā brīdī pāriet uz noslēguma posmu jeb kodu", "Jump to the closing coda when directed", "В указанном месте перейти к завершению, то есть коде"),
  term(97, "Fine", R, "Šajā vietā beidz atskaņojumu, ja tā norādīts", "End the performance here when directed", "Закончить исполнение здесь по указанию"),
  term(98, "Attacca", R, "Nākamo daļu sāk bez pārtraukuma", "Begin the next section without a break", "Начать следующую часть без перерыва"),
  term(99, "Prima volta", R, "Noslēgums, ko spēlē pirmajā reizē", "Ending played the first time through", "Окончание, которое играют в первый раз"),
  term(100, "Seconda volta", R, "Noslēgums, ko spēlē otrajā reizē", "Ending played the second time through", "Окончание, которое играют во второй раз"),
];

export const MUSIC_DUEL_PAIR_COUNTS = [3, 5, 7] as const;
export type MusicDuelPairCount = typeof MUSIC_DUEL_PAIR_COUNTS[number];
export type MusicDuelTopic = MusicDuelCategory | "Visi" | "Līdzīgi";
export type MusicDuelRound = { left: MusicDuelTerm[]; right: MusicDuelTerm[] };

// Near-synonyms are intentionally not offered as competing answers.
export const DUEL_EXCLUSION_GROUPS = [
  ["dt-13", "dt-47"], // smooth acceleration and pressing forward
  ["dt-14", "dt-45", "dt-48"], // gradual slowing/broadening
  ["dt-49", "dt-54"], // flexible timing
  ["dt-23", "dt-63", "dt-64", "dt-65", "dt-66", "dt-68"], // fading gestures
  ["dt-24", "dt-67"], // emphasis
  ["dt-69", "dt-72"], // louder
  ["dt-70", "dt-71"], // softer
  ["dt-28", "dt-77"], // sustaining
] as const;

export const DUEL_SIMILAR_FAMILIES = [
  ["dt-16", "dt-17", "dt-18", "dt-19", "dt-20", "dt-21", "dt-60", "dt-61"],
  ["dt-02", "dt-03", "dt-04", "dt-05", "dt-06", "dt-41", "dt-53"],
  ["dt-07", "dt-08", "dt-09", "dt-10", "dt-11", "dt-12", "dt-57"],
  ["dt-13", "dt-14", "dt-15", "dt-42", "dt-43", "dt-44", "dt-45", "dt-46"],
  ["dt-22", "dt-23", "dt-25", "dt-58", "dt-59", "dt-69", "dt-70", "dt-71", "dt-72"],
  ["dt-26", "dt-27", "dt-28", "dt-29", "dt-77", "dt-78", "dt-79"],
  ["dt-74", "dt-75", "dt-80", "dt-81", "dt-82", "dt-83", "dt-84", "dt-85", "dt-86"],
  ["dt-40", "dt-91", "dt-92", "dt-93", "dt-94", "dt-95", "dt-96", "dt-97", "dt-99", "dt-100"],
] as const;

const closeGroup = new Map<string, number>();
DUEL_EXCLUSION_GROUPS.forEach((group, i) => group.forEach((id) => closeGroup.set(id, i)));
const similarIds = new Set<string>(DUEL_SIMILAR_FAMILIES.flat());
export function musicDuelPool(topic: MusicDuelTopic) {
  return topic === "Līdzīgi" ? MUSIC_DUEL_TERMS.filter((item) => similarIds.has(item.id))
    : topic === "Visi" ? MUSIC_DUEL_TERMS : MUSIC_DUEL_TERMS.filter((item) => item.category === topic);
}
const normalized = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

export function canPairInSameDuel(left: MusicDuelTerm, right: MusicDuelTerm) {
  return left.id !== right.id &&
    normalized(left.italian) !== normalized(right.italian) &&
    (!closeGroup.has(left.id) || closeGroup.get(left.id) !== closeGroup.get(right.id)) &&
    (["lv", "en", "ru"] as const).every((lang) => normalized(left.translations[lang]) !== normalized(right.translations[lang]));
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createMusicDuelRound(
  topic: MusicDuelTopic,
  size: MusicDuelPairCount,
  seen: ReadonlySet<string> = new Set(),
  previous: ReadonlySet<string> = new Set(),
  random = Math.random,
): MusicDuelRound {
  const pool = shuffle(musicDuelPool(topic), random);
  let fresh = pool.filter((item) => !seen.has(item.id) && !previous.has(item.id));
  const later = pool.filter((item) => seen.has(item.id) && !previous.has(item.id));
  const prior = pool.filter((item) => previous.has(item.id));
  if (topic === "Līdzīgi") {
    const possibilities = shuffle(DUEL_SIMILAR_FAMILIES, random).map((family) => {
      const ids = new Set<string>(family);
      return fresh.filter((item) => ids.has(item.id));
    });
    const related = possibilities.find((family) =>
      family.some((item, i) => family.slice(i + 1).some((other) => canPairInSameDuel(item, other))));
    if (related) {
      const order = new Set(related.map(({ id }) => id));
      fresh = [...related, ...fresh.filter(({ id }) => !order.has(id))];
    }
  }
  const picked: MusicDuelTerm[] = [];
  for (const item of [...fresh, ...later, ...prior]) {
    if (picked.length === size) break;
    if (picked.every((other) => canPairInSameDuel(other, item))) picked.push(item);
  }
  const left = shuffle(picked, random);
  const right = shuffle(picked, random);
  if (right.length > 1 && right.every((item, i) => item.id === left[i].id)) {
    right.push(right.shift()!);
  }
  return { left, right };
}
