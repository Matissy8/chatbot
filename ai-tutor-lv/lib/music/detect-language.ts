export type SupportedLanguage = "lv" | "en" | "ru";

const LATVIAN_DIACRITICS = /[āčēģīķļņšūžĀČĒĢĪĶĻŅŠŪŽ]/g;
const CYRILLIC_CHARS = /[а-яА-ЯёЁ]/g;

const LV_COMMON_WORDS = new Set([
  "un", "ir", "vai", "ka", "kas", "par", "no", "uz", "ar", "pie", "man", "mani",
  "ludzu", "paskaidro", "uzraksti", "kapec", "kura", "kurs", "cik", "so",
  "tas", "ta", "nav", "bus", "var", "vari", "akords", "gamma", "tonalitate",
  "intervals", "solfedzo", "notis", "takti", "atrisinas", "minora", "majora",
]);

const EN_COMMON_WORDS = new Set([
  "the", "is", "are", "what", "how", "why", "can", "you", "please", "explain",
  "write", "give", "me", "in", "of", "to", "for", "with", "and", "or", "chord",
  "scale", "key", "interval", "solfege", "notes", "measure", "resolution",
  "minor", "major", "help", "understand", "this", "that",
]);

export function detectExplicitLanguageOverride(text: string): SupportedLanguage | null {
  const lower = text.toLowerCase();
  if (
    ["latviski", "latviešu", "latvian", "in latvian", "по-латышски", "на латышском"]
      .some((phrase) => lower.includes(phrase))
  ) return "lv";
  if (
    ["angliski", "angļu", "english", "in english", "по-английски", "на английском"]
      .some((phrase) => lower.includes(phrase))
  ) return "en";
  if (
    ["krieviski", "krievu", "russian", "in russian", "по-русски", "на русском"]
      .some((phrase) => lower.includes(phrase))
  ) return "ru";
  return null;
}

export function detectTextLanguage(
  rawText: string,
  fallbackLanguage: SupportedLanguage = "lv"
): SupportedLanguage {
  const cleaned = rawText
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .trim();
  if (!cleaned) return fallbackLanguage;
  if ((cleaned.match(CYRILLIC_CHARS)?.length ?? 0) >= 2) return "ru";
  if ((cleaned.match(LATVIAN_DIACRITICS)?.length ?? 0) >= 1) return "lv";

  const words = cleaned
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 2);
  if (words.length === 0) return fallbackLanguage;

  let lvScore = 0;
  let enScore = 0;
  for (const word of words) {
    if (LV_COMMON_WORDS.has(word)) lvScore++;
    if (EN_COMMON_WORDS.has(word)) enScore++;
  }
  if (lvScore > enScore) return "lv";
  if (enScore > lvScore) return "en";
  return fallbackLanguage;
}

export function resolveReplyLanguage(
  userMessage: string,
  selectedUiLanguage: SupportedLanguage = "lv"
): SupportedLanguage {
  return detectExplicitLanguageOverride(userMessage)
    ?? detectTextLanguage(userMessage, selectedUiLanguage);
}
