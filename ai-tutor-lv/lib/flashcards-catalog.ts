import { additionalFlashcards } from "./flashcard-expansion";
import { curriculumFlashcards } from "./flashcard-curriculum";
import { originalFlashcards } from "./music-learning-data";
import { hasLocalizedFlashcard } from "./flashcard-localization";

export type Flashcard = {
  id: string;
  term: string;
  category: string;
  definition: string;
  example: string;
};

// Stable IDs are also used by saved progress. Only update categories here.
const originalTopics: Readonly<Record<string, string>> = {
  enharmonism: "Nošu sistēma",
  skanurinda: "Skaņkārtas",
  diezs: "Nošu sistēma", bemols: "Nošu sistēma", bekars: "Nošu sistēma",
  dubultdiezs: "Nošu sistēma", dubultbemols: "Nošu sistēma",
  "alta-tenora-atslegas": "Nošu sistēma",
  "diatonic-semitone": "Intervāli", "chromatic-semitone": "Intervāli",
  "raksturigie-intervali": "Intervāli", "intervala-apversums": "Intervāli",
  konsonanse: "Intervāli", disonanse: "Intervāli", nona: "Intervāli", decima: "Intervāli",
  "jauktie-taktsmeri": "Ritms un taktsmērs", "alla-breve": "Ritms un taktsmērs",
  uztakts: "Ritms un taktsmērs", sinkope: "Ritms un taktsmērs",
  triole: "Ritms un taktsmērs", kvartole: "Ritms un taktsmērs", kvintole: "Ritms un taktsmērs",
  "paralelas-tonalitates": "Skaņkārtas", "vienvarda-tonalitates": "Skaņkārtas",
  "harmonic-major": "Skaņkārtas", "harmonic-minor": "Skaņkārtas", "melodic-minor": "Skaņkārtas",
  pentatonika: "Skaņkārtas", dorian: "Skaņkārtas", phrygian: "Skaņkārtas",
  lydian: "Skaņkārtas", mixolydian: "Skaņkārtas", transpozicija: "Skaņkārtas",
  "grave-largo": "Itāļu mūzikas termini", "adagio-andante": "Itāļu mūzikas termini",
  "moderato-allegretto": "Itāļu mūzikas termini", "allegro-vivace-presto": "Itāļu mūzikas termini",
  "accelerando-stringendo": "Itāļu mūzikas termini", "ritardando-rallentando": "Itāļu mūzikas termini",
  sforzando: "Dinamika",
  periods: "Mūzikas forma", rondo: "Mūzikas forma", "variaciju-forma": "Mūzikas forma",
  "sonatas-allegro": "Mūzikas forma", polifonija: "Mūzikas forma", homofonija: "Mūzikas forma",
  "imitacija-kanons": "Mūzikas forma", fuga: "Mūzikas forma", "basso-ostinato": "Mūzikas forma",
};

export const flashcards: readonly Flashcard[] = [
  ...originalFlashcards.map((card) => ({ ...card, category: originalTopics[card.id] ?? card.category })),
  ...additionalFlashcards,
  ...curriculumFlashcards,
];

const knownIds = new Set(flashcards.map((card) => card.id));
const latvianOnlyIds = new Set<string>(flashcards.filter(card=>!hasLocalizedFlashcard(card)).map(card=>card.id));
export const hasFlashcard = (id: string) => knownIds.has(id);
export const isLatvianOnlyFlashcard = (id: string) => latvianOnlyIds.has(id);

const legacyFlashcardIds = new Set<string>(originalFlashcards.map(({ id }) => id));

export function reviewRpcForFlashcard(id: string) {
  if (!hasFlashcard(id)) return null;
  return legacyFlashcardIds.has(id) ? "record_flashcard_review" : "record_curriculum_flashcard_review";
}
