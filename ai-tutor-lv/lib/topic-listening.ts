import type { Language } from "./i18n";

export type ListeningMode = "mixed" | "work" | "composer" | "feature";
type QuestionKind = Exclude<ListeningMode, "mixed">;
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
const kinds: readonly QuestionKind[] = ["work", "composer", "feature"];

function shuffled<T>(arr: readonly T[], random: () => number) {
  const values = [...arr];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export type PieceQuestion = { piece: TopicPiece; kind: QuestionKind; choices: TopicPiece[] };
export function createPieceRound(mode: ListeningMode, random = Math.random): PieceQuestion[] {
  const order = shuffled(TOPIC_PIECES, random);
  const modalities = shuffled<QuestionKind>([...kinds, "work"], random);
  return order.map((piece, index) => ({
    piece, kind: mode === "mixed" ? modalities[index] : mode,
    choices: shuffled(TOPIC_PIECES, random),
  }));
}

export function clipPath(piece: TopicPiece) {
  return `/maestro-listening/clip-${piece.id}.mp3`;
}
