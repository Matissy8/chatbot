import { flashcards, type Flashcard } from "./flashcards-catalog";

export const flashcardChapters = [
  { id: "notation", categories: ["Nošu sistēma", "Teorija"], label: {
    lv: "Nošu raksts", en: "Music notation", ru: "Нотная запись",
  }, detail: {
    lv: "Atslēgas, nošlīnijas un alterācijas zīmes.", en: "Clefs, staff positions and accidentals.", ru: "Ключи, нотный стан и знаки альтерации.",
  }},
  { id: "rhythm", categories: ["Ritms un taktsmērs"], label: {
    lv: "Ritms un taktsmērs", en: "Rhythm and metre", ru: "Ритм и размер",
  }, detail: {
    lv: "Nošu ilgumi, pauzes, uzsvari un takts dalījums.", en: "Note lengths, rests, accents and beat groups.", ru: "Длительности, паузы, акценты и группировка долей.",
  }},
  { id: "intervals", categories: ["Intervāli", "Mūzikas teorija", "Solfedžo"], label: {
    lv: "Intervāli un solfedžo", en: "Intervals and solfège", ru: "Интервалы и сольфеджио",
  }, detail: {
    lv: "Intervālu uzbūve, toņu skaits un apvērsumi.", en: "Interval spelling, semitones and inversions.", ru: "Построение интервалов, полутоны и обращения.",
  }},
  { id: "scales", categories: ["Skaņkārtas"], label: {
    lv: "Tonalitātes un skaņkārtas", en: "Keys and scales", ru: "Тональности и лады",
  }, detail: {
    lv: "Mažors, minors, pakāpes un tonalitātes zīmes.", en: "Major, minor, scale degrees and key signatures.", ru: "Мажор, минор, ступени и ключевые знаки.",
  }},
  { id: "harmony", categories: ["Akordi", "Harmonija"], label: {
    lv: "Akordi un harmonija", en: "Chords and harmony", ru: "Аккорды и гармония",
  }, detail: {
    lv: "Trijskaņi, septakordi, funkcijas un kadences.", en: "Triads, seventh chords, functions and cadences.", ru: "Трезвучия, септаккорды, функции и каденции.",
  }},
  { id: "performance", categories: ["Itāļu mūzikas termini", "Dinamika", "Izpildījuma veids"], label: {
    lv: "Temps, dinamika un artikulācija", en: "Tempo, dynamics and articulation", ru: "Темп, динамика и артикуляция",
  }, detail: {
    lv: "Kā saprast un izpildīt norādes notīs.", en: "How to read and perform musical directions.", ru: "Чтение и исполнение музыкальных указаний.",
  }},
  { id: "form", categories: ["Mūzikas forma", "Mūzikas literatūra"], label: {
    lv: "Mūzikas forma un literatūra", en: "Musical form and literature", ru: "Музыкальная форма и литература",
  }, detail: {
    lv: "Skaņdarbu uzbūve, žanri, komponisti un darbi.", en: "Structures, genres, composers and works.", ru: "Строение произведений, жанры, композиторы и сочинения.",
  }},
  { id: "instruments", categories: ["Instrumenti"], label: {
    lv: "Mūzikas instrumenti", en: "Musical instruments", ru: "Музыкальные инструменты",
  }, detail: {
    lv: "Instrumentu saimes, skaņas veidošana un tembrs.", en: "Instrument families, sound production and timbre.", ru: "Группы инструментов, звукоизвлечение и тембр.",
  }},
] as const;

export type FlashcardChapterId = (typeof flashcardChapters)[number]["id"];
export type FlashcardSelection = FlashcardChapterId | "all";

const chapterByCategory = new Map<string, FlashcardChapterId>(
  flashcardChapters.flatMap(({ id, categories }) => [...categories].map((category) => [category, id] as const)),
);

export function chapterForCategory(category: string) {
  return chapterByCategory.get(category);
}

const cardsByChapter = new Map<FlashcardChapterId, Flashcard[]>();
for (const card of flashcards) {
  const section = chapterForCategory(card.category);
  if (!section) continue;
  const cards = cardsByChapter.get(section);
  if (cards) cards.push(card);
  else cardsByChapter.set(section, [card]);
}

export function cardsInChapter(selection: FlashcardSelection): readonly Flashcard[] {
  return selection === "all" ? flashcards : cardsByChapter.get(selection) ?? [];
}

const topicNames: Readonly<Record<string, { en: string; ru: string }>> = {
  "Nošu sistēma": { en: "Staff notation", ru: "Нотный стан" },
  "Ritms un taktsmērs": { en: "Rhythm and metre", ru: "Ритм и размер" },
  "Intervāli": { en: "Intervals", ru: "Интервалы" },
  "Solfedžo": { en: "Solfège", ru: "Сольфеджио" },
  "Skaņkārtas": { en: "Scales and modes", ru: "Гаммы и лады" },
  "Akordi": { en: "Chords", ru: "Аккорды" },
  "Harmonija": { en: "Harmony", ru: "Гармония" },
  "Itāļu mūzikas termini": { en: "Italian musical terms", ru: "Итальянские музыкальные термины" },
  "Dinamika": { en: "Dynamics", ru: "Динамика" },
  "Izpildījuma veids": { en: "Articulation and technique", ru: "Артикуляция и приёмы" },
  "Mūzikas forma": { en: "Musical form", ru: "Музыкальная форма" },
  "Mūzikas literatūra": { en: "Music literature", ru: "Музыкальная литература" },
  "Instrumenti": { en: "Instruments", ru: "Инструменты" },
  "Teorija": { en: "Theory", ru: "Теория" },
  "Mūzikas teorija": { en: "Music theory", ru: "Теория музыки" },
};
export const flashcardTopicLabel = (category: string, language: "lv" | "en" | "ru") =>
  language === "lv" ? category : topicNames[category]?.[language] ?? category;
