import { DEBUSSY } from "./impressionism-listening";
import { listeningAnswer as answer, listeningText as name, type ListeningTarget } from "./topic-listening-engine";
import type { Language } from "./i18n";

type Text = Readonly<Record<Language, string>>;
const text = (lv: string, en: string, ru: string): Text => ({ lv, en, ru });

export const TOPIC_PIECES = [
  {
    id: "01", source: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1778",
    work: text("Clair de lune («Mēnessgaisma»)", "Clair de lune", "Clair de lune («Лунный свет»)"),
    composer: text("Klods Debisī", "Claude Debussy", "Клод Дебюсси"),
    feature: text("Lēnas, ilgstošas saskaņas ar klusuma brīžiem", "Slow, sustained harmonies with moments of silence", "Медленные, протяжные созвучия с паузами"),
    explanation: text("Sākumā klusi skan vairākas notis reizē. Starp saskaņām dzirdamas pauzes.", "Soft notes sound together at the start, with pauses between the harmonies.", "В начале мягко звучат несколько нот одновременно, между созвучиями слышны паузы."),
    edition: "Keith OHara, Mutopia 1778, E. Fromont (1905)",
  },
  {
    id: "02", source: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=5",
    work: text("Prelūdija Do mažorā (BWV 846)", "Prelude in C major (BWV 846)", "Прелюдия до мажор (BWV 846)"),
    composer: text("Johans Sebastiāns Bahs", "Johann Sebastian Bach", "Иоганн Себастьян Бах"),
    feature: text("Vienmērīga lauztu akordu plūsma: notis skan cita pēc citas", "An even flow of broken chords, with notes sounding one after another", "Ровный поток разложенных аккордов: ноты звучат по очереди"),
    explanation: text("Akorda skaņas tiek spēlētas cita pēc citas, un līdzīgais ritma zīmējums atkārtojas.", "Successive notes spell out the chords, and the same rhythmic pattern recurs.", "Звуки аккордов идут по очереди, и похожий ритмический рисунок повторяется."),
    edition: "Tobias Erbsland, Mutopia 5",
  },
  {
    id: "03", source: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=497",
    work: text("5. simfonija, 1. daļa", "Symphony No. 5, first movement", "Симфония № 5, первая часть"),
    composer: text("Ludvigs van Bēthovens", "Ludwig van Beethoven", "Людвиг ван Бетховен"),
    feature: text("Trīs īsi atkārtojumi, kam seko viena gara skaņa", "Three short repetitions followed by one long sound", "Три коротких повторения, за которыми следует один долгий звук"),
    explanation: text("Sākuma ritms ir trīs īsas skaņas un viena gara. Fragmentā motīvs skan atkārtoti.", "The opening has three short sounds and one long sound. The motif recurs in the excerpt.", "В начале слышны три коротких и один длинный звук. Этот мотив в отрывке повторяется."),
    edition: "Magnus Lewis-Smith, piano reduction, Mutopia 497, Augener's Edition",
  },
  {
    id: "04", source: "https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=900",
    work: text("Mazā nakts mūzika (K. 525), 1. daļa", "Eine kleine Nachtmusik (K. 525), first movement", "Маленькая ночная серенада (K. 525), первая часть"),
    composer: text("Volfgangs Amadejs Mocarts", "Wolfgang Amadeus Mozart", "Вольфганг Амадей Моцарт"),
    feature: text("Sākuma melodija skaidri lec starp dažāda augstuma skaņām", "The opening melody makes clear jumps between pitches", "Начальная мелодия заметно скачет между звуками разной высоты"),
    explanation: text("Jau pašā sākumā dzirdams lēciens starp sol un re. Šis ir stīgu skaņdarba klavieru atveidojums.", "The opening clearly jumps between G and D. This is a piano rendering of a work for strings.", "В начале отчётливо слышен скачок между соль и ре. Здесь звучит фортепианное переложение струнного произведения."),
    edition: "Anonymous / gnomino, Mutopia 900, rendered on piano",
  },
] as const;

export type TopicPiece = typeof TOPIC_PIECES[number];
export function clipPath(piece: TopicPiece) {
  return `/maestro-listening/clip-${piece.id}.mp3`;
}

const BASE_COMPOSERS = [
  DEBUSSY,
  answer("johann-sebastian-bach", TOPIC_PIECES[1].composer, ["Johann S. Bach", "J. S. Bach", "J. S. Bahs", "Johans Sebastians Bahs"], ["Bahs", "Bach", "Бах"]),
  answer("ludwig-van-beethoven", TOPIC_PIECES[2].composer, ["L. van Beethoven", "L. van Bēthovens", "Ludwig Beethoven"], ["Bēthovens", "Beethoven", "Бетховен"]),
  answer("wolfgang-amadeus-mozart", TOPIC_PIECES[3].composer, ["W. A. Mozart", "V. A. Mocarts", "Wolfgang Mozart", "В. А. Моцарт"], ["Mocarts", "Mozart", "Моцарт"]),
] as const;
const FIRST_MOVEMENT = answer("first", name("I daļa", "First movement", "I часть"), ["1", "I", "1. daļa", "pirmā daļa", "movement 1", "1 часть"]);
const BASE_WORKS = [
  answer("debussy-moonlight", TOPIC_PIECES[0].work, ["Clair de lune", "Mēnessgaisma", "Mēness gaisma", "Moonlight", "Лунный свет"]),
  answer("bach-bwv846", TOPIC_PIECES[1].work, ["BWV 846", "Prelūdija Do mažorā", "Prelūdija C dur", "Prelude in C major", "Прелюдия до мажор"]),
  answer("beethoven-symphony5", name("5. simfonija", "Symphony No. 5", "Симфония № 5"), ["Piektā simfonija", "5 simfonija 1 daļa", "Symphony No. 5 first movement", "5th symphony", "Пятая симфония"], ["simfonija", "symphony"]),
  answer("mozart-k525", name("Mazā nakts mūzika (K. 525)", "Eine kleine Nachtmusik (K. 525)", "Маленькая ночная серенада (K. 525)"), ["Mazā nakts mūzika", "Eine kleine Nachtmusik", "A Little Night Music", "K 525", "Маленькая ночная серенада"]),
] as const;

export const CLASSIC_TARGETS: readonly ListeningTarget[] = TOPIC_PIECES.map((piece, index) => ({
  id: piece.id,
  composer: BASE_COMPOSERS[index],
  work: BASE_WORKS[index],
  ...(index >= 2 ? { section: FIRST_MOVEMENT } : {}),
  feature: answer(`legacy-feature-${piece.id}`, piece.feature),
  explanation: piece.explanation,
  clips: [{
    id: piece.id,
    path: clipPath(piece),
    url: piece.source,
    credit: `${piece.edition}; Maestro piano render, FreePats Upright Piano KW (CC0)`,
    licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  }],
}));
